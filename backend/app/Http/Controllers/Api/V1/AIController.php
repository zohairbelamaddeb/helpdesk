<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\AIUsageLog;
use App\Models\Ticket;
use App\Models\TicketMessage;
use App\Services\AI\AIAnalyticsService;
use App\Services\AI\AIClassificationService;
use App\Services\AI\AIKnowledgeBaseService;
use App\Services\AI\AIPriorityService;
use App\Services\AI\AIProviderInterface;
use App\Services\AI\AIReplySuggestionService;
use App\Services\AI\AIResolutionMemoryService;
use App\Services\AI\AISentimentService;
use App\Services\AI\AITicketSummaryService;
use App\Services\AI\Exceptions\AIProviderException;
use Illuminate\Http\Request;

/**
 * Section 20: AI endpoints. Every action here:
 *  - enforces tenant isolation (the underlying models are already scoped,
 *    and we additionally authorize against the specific ticket/org),
 *  - fails gracefully with HTTP 503 + a clear message when AI isn't
 *    configured or the provider errors out, rather than a generic 500,
 *  - never fabricates a result: on failure, nothing is returned/stored.
 */
class AIController extends Controller
{
    public function classifyTicket(Request $request, Ticket $ticket, AIClassificationService $service)
    {
        $this->authorize('useAiFeatures', $ticket);

        return $this->runAiAction(fn () => $service->classify($ticket, $request->user()));
    }

    public function correctClassification(Request $request, Ticket $ticket)
    {
        $this->authorize('useAiFeatures', $ticket);

        $validated = $request->validate(['category' => ['required', 'string', 'in:'.implode(',', config('ai.categories'))]]);

        $ticket->update(['category' => $validated['category'], 'category_overridden' => true]);

        return $this->success($ticket->fresh(), 'Classification corrected.');
    }

    public function suggestPriority(Request $request, Ticket $ticket, AIPriorityService $service)
    {
        $this->authorize('useAiFeatures', $ticket);

        return $this->runAiAction(fn () => $service->suggestPriority($ticket, $request->user()));
    }

    public function analyzeSentiment(Request $request, TicketMessage $message, AISentimentService $service)
    {
        $this->authorize('useAiFeatures', $message->ticket);

        return $this->runAiAction(fn () => $service->analyze($message));
    }

    public function suggestReply(Request $request, Ticket $ticket, AIReplySuggestionService $service)
    {
        $this->authorize('useAiFeatures', $ticket);

        return $this->runAiAction(fn () => $service->suggestReply($ticket, $request->user()));
    }

    public function summarizeTicket(Request $request, Ticket $ticket, AITicketSummaryService $service)
    {
        $this->authorize('useAiFeatures', $ticket);

        return $this->runAiAction(fn () => $service->summarize($ticket, $request->user()));
    }

    public function searchKnowledgeBase(Request $request, AIKnowledgeBaseService $service)
    {
        // Route-level middleware (role:client,support_agent,company_admin)
        // already excludes Super Admin, who has no organization_id and
        // whose articles/embeddings would otherwise be impossible to scope.
        // This check is defense in depth in case the route is ever reused
        // or the middleware list changes: we never pass a null
        // organization into the AI service, and we never fabricate an
        // org context for an account that doesn't have one.
        $organization = $request->user()->organization;

        if (! $organization) {
            return $this->failure(
                'Knowledge base search requires an organization context and is not available to Super Admin accounts.',
                422
            );
        }

        $validated = $request->validate(['problem' => ['required', 'string', 'max:5000']]);

        return $this->runAiAction(fn () => $service->search($organization, $validated['problem']));
    }

    public function similarResolutions(Request $request, Ticket $ticket, AIResolutionMemoryService $service)
    {
        $this->authorize('useAiFeatures', $ticket);

        return $this->runAiAction(fn () => $service->findSimilarResolutions($ticket));
    }

    public function ticketInsights(Request $request, AIAnalyticsService $service)
    {
        if (! $request->user()->isCompanyAdmin()) {
            abort(403);
        }

        return $this->runAiAction(fn () => $service->generateInsights($request->user()->organization, $request->user()));
    }

    public function usage(Request $request)
    {
        $orgId = $request->user()->organization_id;

        $byFeature = AIUsageLog::forOrganization($orgId)
            ->selectRaw('feature, COUNT(*) as calls, SUM(total_tokens) as total_tokens, SUM(success = 0) as failures')
            ->groupBy('feature')
            ->get();

        return $this->success([
            'is_ai_configured' => app(AIProviderInterface::class)->isConfigured(),
            'usage_by_feature' => $byFeature,
        ]);
    }

    /**
     * Uniformly turns AIProviderException into a 503 with a clear,
     * actionable message instead of a generic failure -- the rest of the
     * platform must keep working even when this happens.
     */
    private function runAiAction(\Closure $action)
    {
        try {
            return $this->success($action());
        } catch (AIProviderException $e) {
            return $this->failure($e->getMessage(), 503);
        }
    }
}
