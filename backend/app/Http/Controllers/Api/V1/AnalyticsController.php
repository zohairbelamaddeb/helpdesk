<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\CustomerFeedback;
use App\Models\Ticket;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\Request;

/**
 * Section 13: Analytics and Reporting (Company Admin Dashboard).
 */
class AnalyticsController extends Controller
{
    public function dashboard(Request $request)
    {
        $orgId = $request->user()->organization_id;
        [$from, $to] = $this->resolveDateRange($request);

        $base = Ticket::forOrganization($orgId)->whereBetween('created_at', [$from, $to]);

        $statusCounts = (clone $base)->selectRaw('status, COUNT(*) as total')->groupBy('status')->pluck('total', 'status');
        $priorityCounts = (clone $base)->selectRaw('priority, COUNT(*) as total')->groupBy('priority')->pluck('total', 'priority');
        $categoryCounts = (clone $base)->selectRaw('category, COUNT(*) as total')->groupBy('category')->pluck('total', 'category');

        $avgResponseMinutes = (clone $base)
            ->whereNotNull('first_responded_at')
            ->selectRaw('AVG(TIMESTAMPDIFF(MINUTE, created_at, first_responded_at)) as avg_minutes')
            ->value('avg_minutes');

        $avgResolutionMinutes = (clone $base)
            ->whereNotNull('resolved_at')
            ->selectRaw('AVG(TIMESTAMPDIFF(MINUTE, created_at, resolved_at)) as avg_minutes')
            ->value('avg_minutes');

        $slaTotal = (clone $base)->whereNotNull('resolved_at')->whereNotNull('resolution_due_at')->count();
        $slaMet = (clone $base)->whereNotNull('resolved_at')->whereNotNull('resolution_due_at')
            ->whereColumn('resolved_at', '<=', 'resolution_due_at')->count();

        $agentWorkload = User::forOrganization($orgId)
            ->where('role', 'support_agent')
            ->withCount(['assignedTickets as active_tickets_count' => fn ($q) => $q->whereNotIn('status', ['resolved', 'closed'])])
            ->withCount(['assignedTickets as resolved_tickets_count' => fn ($q) => $q->where('status', 'resolved')])
            ->get(['id', 'name', 'is_available']);

        $satisfaction = CustomerFeedback::forOrganization($orgId)
            ->whereBetween('created_at', [$from, $to])
            ->selectRaw('COUNT(*) as total, AVG(rating) as average_rating')
            ->first();

        return $this->success([
            'date_range' => ['from' => $from->toDateString(), 'to' => $to->toDateString()],
            'total_tickets' => (clone $base)->count(),
            'new_tickets' => $statusCounts['new'] ?? 0,
            'open_tickets' => $statusCounts['open'] ?? 0,
            'in_progress_tickets' => $statusCounts['in_progress'] ?? 0,
            'resolved_tickets' => $statusCounts['resolved'] ?? 0,
            'overdue_tickets' => Ticket::forOrganization($orgId)->whereNotIn('status', ['resolved', 'closed'])->where('resolution_due_at', '<', now())->count(),
            'average_response_minutes' => round((float) $avgResponseMinutes, 1),
            'average_resolution_minutes' => round((float) $avgResolutionMinutes, 1),
            'sla_compliance_rate' => $slaTotal > 0 ? round(($slaMet / $slaTotal) * 100, 1) : null,
            'agent_workload' => $agentWorkload,
            'customer_satisfaction' => [
                'total_ratings' => (int) ($satisfaction->total ?? 0),
                'average_rating' => round((float) ($satisfaction->average_rating ?? 0), 2),
            ],
            'ticket_categories' => $categoryCounts,
            'ticket_priority_distribution' => $priorityCounts,
        ]);
    }

    public function exportCsv(Request $request)
    {
        $orgId = $request->user()->organization_id;
        [$from, $to] = $this->resolveDateRange($request);

        $tickets = Ticket::forOrganization($orgId)
            ->whereBetween('created_at', [$from, $to])
            ->with(['client:id,name,email', 'assignedAgent:id,name'])
            ->get();

        $filename = 'tickets-export-'.now()->timestamp.'.csv';

        return response()->streamDownload(function () use ($tickets) {
            $handle = fopen('php://output', 'w');
            fputcsv($handle, ['Reference', 'Title', 'Category', 'Priority', 'Status', 'Client', 'Agent', 'Created At', 'Resolved At']);

            foreach ($tickets as $t) {
                fputcsv($handle, [
                    $t->reference, $t->title, $t->category, $t->priority->value, $t->status->value,
                    $t->client->email ?? '', $t->assignedAgent->name ?? 'Unassigned',
                    $t->created_at, $t->resolved_at,
                ]);
            }

            fclose($handle);
        }, $filename, ['Content-Type' => 'text/csv']);
    }

    private function resolveDateRange(Request $request): array
    {
        $to = $request->filled('to') ? Carbon::parse($request->to) : now();
        $from = $request->filled('from') ? Carbon::parse($request->from) : now()->subDays(30);

        return [$from->startOfDay(), $to->endOfDay()];
    }
}
