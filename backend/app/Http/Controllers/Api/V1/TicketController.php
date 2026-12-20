<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\TicketStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Ticket\AssignTicketRequest;
use App\Http\Requests\Ticket\StoreTicketRequest;
use App\Http\Requests\Ticket\UpdateTicketRequest;
use App\Http\Resources\TicketResource;
use App\Models\Ticket;
use App\Models\User;
use App\Services\TicketAssignmentService;
use App\Services\TicketService;
use Illuminate\Http\Request;

class TicketController extends Controller
{
    public function __construct(
        private readonly TicketService $ticketService,
        private readonly TicketAssignmentService $assignmentService,
    ) {}

    public function index(Request $request)
    {
        $user = $request->user();

        $query = Ticket::query()->with(['client', 'assignedAgent', 'department:id,name']);

        // Role-based visibility, ON TOP OF the tenant scope already applied
        // by the model's global scope -- defense in depth. This MUST mirror
        // TicketPolicy::agentCanAccessTicket() exactly: an agent should
        // never see a ticket in this listing that a subsequent `show` call
        // then (correctly) rejects with a 403, nor be missing a ticket here
        // that they are in fact allowed to open.
        if ($user->isClient()) {
            $query->where('client_id', $user->id);
        } elseif ($user->isSupportAgent()) {
            $departmentIds = $user->departments()->pluck('departments.id');

            $query->where(function ($q) use ($user, $departmentIds) {
                $q->where('assigned_agent_id', $user->id)
                    ->orWhere(function ($unassigned) use ($departmentIds) {
                        // Unassigned tickets are only visible if they're in
                        // the general queue (no department resolved yet) or
                        // routed to one of this agent's departments.
                        $unassigned->whereNull('assigned_agent_id')
                            ->where(function ($scope) use ($departmentIds) {
                                $scope->whereNull('department_id')
                                    ->orWhereIn('department_id', $departmentIds);
                            });
                    });
            });
        }
        // Company Admin: no extra filter -- full organization visibility.

        $query->when($request->filled('status'), fn ($q) => $q->where('status', $request->status))
            ->when($request->filled('priority'), fn ($q) => $q->where('priority', $request->priority))
            ->when($request->filled('category'), fn ($q) => $q->where('category', $request->category))
            ->when($request->boolean('unassigned_only'), fn ($q) => $q->whereNull('assigned_agent_id'))
            ->when($request->filled('department_id'), fn ($q) => $q->where('department_id', $request->department_id))
            ->when($request->filled('assigned_agent_id'), fn ($q) => $q->where('assigned_agent_id', $request->assigned_agent_id))
            ->when($request->filled('search'), fn ($q) => $q->where(fn ($w) => $w
                ->where('title', 'like', "%{$request->search}%")
                ->orWhere('reference', 'like', "%{$request->search}%")))
            ->when($request->boolean('overdue_only'), fn ($q) => $q->whereNotIn('status', ['resolved', 'closed'])->where('resolution_due_at', '<', now()));

        $sort = $request->get('sort', '-created_at');
        $direction = str_starts_with($sort, '-') ? 'desc' : 'asc';
        $column = ltrim($sort, '-');
        if (in_array($column, ['created_at', 'priority', 'status', 'resolution_due_at'], true)) {
            $query->orderBy($column, $direction);
        }

        $tickets = $query->paginate($request->integer('per_page', 20));

        return $this->success(TicketResource::collection($tickets)->response()->getData(true));
    }

    public function store(StoreTicketRequest $request)
    {
        $ticket = $this->ticketService->createTicket($request->user(), $request->validated());

        return $this->success(new TicketResource($ticket->load(['client', 'assignedAgent', 'department'])), 'Ticket created.', 201);
    }

    public function show(Ticket $ticket)
    {
        $this->authorize('view', $ticket);

        return $this->success(new TicketResource($ticket->load(['client', 'assignedAgent', 'department', 'feedback'])));
    }

    public function update(UpdateTicketRequest $request, Ticket $ticket)
    {
        $validated = $request->validated();

        if (isset($validated['category']) && $request->user()->isStaff()) {
            $ticket->category_overridden = true;
        }

        if (isset($validated['status'])) {
            $this->ticketService->changeStatus($ticket, TicketStatus::from($validated['status']), $request->user());
            unset($validated['status']);
        }

        $ticket->update($validated);

        return $this->success(new TicketResource($ticket->fresh(['client', 'assignedAgent', 'department'])), 'Ticket updated.');
    }

    public function destroy(Ticket $ticket)
    {
        $this->authorize('delete', $ticket);
        $ticket->delete();

        return $this->success(null, 'Ticket archived.');
    }

    public function assign(AssignTicketRequest $request, Ticket $ticket)
    {
        $this->authorize('assign', $ticket);

        $agent = User::findOrFail($request->agent_id);

        if ($ticket->assigned_agent_id) {
            $this->assignmentService->reassign($ticket, $agent, $request->user());
        } else {
            $this->assignmentService->manualAssign($ticket, $agent, $request->user());
        }

        return $this->success(new TicketResource($ticket->fresh(['assignedAgent'])), 'Ticket assigned.');
    }

    public function claim(Request $request, Ticket $ticket)
    {
        $this->authorize('claim', $ticket);

        if (! $this->assignmentService->claim($ticket, $request->user())) {
            return $this->failure('This ticket was already claimed or you have reached your active ticket limit.', 409);
        }

        return $this->success(
            new TicketResource($ticket->fresh(['client', 'assignedAgent', 'department'])),
            'Ticket claimed.',
        );
    }

    public function history(Ticket $ticket)
    {
        $this->authorize('view', $ticket);

        return $this->success($ticket->histories()->with('actor:id,name')->get());
    }
}
