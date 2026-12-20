<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\TicketAttachment;
use Illuminate\Support\Facades\Storage;

class AttachmentController extends Controller
{
    public function download(TicketAttachment $attachment)
    {
        $this->authorize('view', $attachment->ticket);

        if ($attachment->ticket_message_id && $attachment->message?->is_internal_note && request()->user()->isClient()) {
            abort(403);
        }

        return Storage::disk($attachment->disk)->download($attachment->path, $attachment->original_name);
    }
}
