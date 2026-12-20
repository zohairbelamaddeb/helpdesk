<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Ticket\FeedbackRequest;
use App\Models\CustomerFeedback;
use App\Models\Ticket;
use Illuminate\Http\Request;

class FeedbackController extends Controller
{
    public function store(FeedbackRequest $request, Ticket $ticket)
    {
        if ($ticket->feedback()->exists()) {
            return $this->failure('Feedback has already been submitted for this ticket.', 409);
        }

        $feedback = CustomerFeedback::create([
            'organization_id' => $ticket->organization_id,
            'ticket_id' => $ticket->id,
            'client_id' => $request->user()->id,
            'rating' => $request->rating,
            'comment' => $request->comment,
        ]);

        return $this->success($feedback, 'Thank you for your feedback.', 201);
    }

    public function stats(Request $request)
    {
        $org = $request->user()->organization_id;

        $stats = CustomerFeedback::forOrganization($org)
            ->selectRaw('COUNT(*) as total, AVG(rating) as average_rating')
            ->first();

        $distribution = CustomerFeedback::forOrganization($org)
            ->selectRaw('rating, COUNT(*) as count')
            ->groupBy('rating')
            ->pluck('count', 'rating');

        return $this->success([
            'total_ratings' => (int) $stats->total,
            'average_rating' => round((float) $stats->average_rating, 2),
            'distribution' => $distribution,
        ]);
    }
}
