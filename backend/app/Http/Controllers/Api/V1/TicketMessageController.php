<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Ticket\StoreTicketMessageRequest;
use App\Http\Resources\TicketMessageResource;
use App\Models\Ticket;
use App\Models\TicketAttachment;
use App\Models\TicketMessage;
use App\Notifications\NewTicketMessageNotification;
use Illuminate\Support\Facades\DB;

class TicketMessageController extends Controller
{
    public function index(Ticket $ticket)
    {
        $this->authorize('view', $ticket);

        $query = $ticket->messages()->with(['author:id,name,role', 'attachments']);

        // Internal notes are never visible to clients -- enforced at the
        // query level, not just hidden in the UI.
        if (request()->user()->isClient()) {
            $query->where('is_internal_note', false);
        }

        return $this->success(TicketMessageResource::collection($query->orderBy('created_at')->get()));
    }

    public function store(StoreTicketMessageRequest $request, Ticket $ticket)
    {
        $isInternalNote = $request->boolean('is_internal_note');

        if ($isInternalNote) {
            $this->authorize('addInternalNote', $ticket);
        } else {
            $this->authorize('reply', $ticket);
        }

        $message = DB::transaction(function () use ($request, $ticket, $isInternalNote) {
            $message = TicketMessage::create([
                'organization_id' => $ticket->organization_id,
                'ticket_id' => $ticket->id,
                'author_id' => $request->user()->id,
                'body' => $request->body,
                'is_internal_note' => $isInternalNote,
            ]);

            foreach ($request->file('attachments', []) as $file) {
                $path = $file->store("tickets/{$ticket->id}/attachments", 'local');

                TicketAttachment::create([
                    'organization_id' => $ticket->organization_id,
                    'ticket_id' => $ticket->id,
                    'ticket_message_id' => $message->id,
                    'uploaded_by' => $request->user()->id,
                    'path' => $path,
                    'original_name' => $file->getClientOriginalName(),
                    'mime_type' => $file->getClientMimeType(),
                    'size_bytes' => $file->getSize(),
                ]);
            }

            // Only a staff reply counts as the SLA "first response" -- a
            // client's own message (e.g. the initial ticket description,
            // or a follow-up while still waiting) must never satisfy it.
            if (! $isInternalNote && $request->user()->isStaff() && ! $ticket->first_responded_at) {
                $ticket->update(['first_responded_at' => now()]);
            }

            return $message;
        });

        if (! $isInternalNote) {
            $notifyTarget = $request->user()->isClient() ? $ticket->assignedAgent : $ticket->client;
            $notifyTarget?->notify(new NewTicketMessageNotification($message));
        }

        return $this->success(new TicketMessageResource($message->load(['author', 'attachments'])), 'Message sent.', 201);
    }
}
