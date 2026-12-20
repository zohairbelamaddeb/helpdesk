<?php

namespace App\Notifications;

use App\Models\TicketMessage;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class NewTicketMessageNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(public readonly TicketMessage $message) {}

    public function via(object $notifiable): array
    {
        return config('mail.notifications_enabled', true) ? ['database', 'mail'] : ['database'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $ticket = $this->message->ticket;

        return (new MailMessage)
            ->subject("New reply on ticket #{$ticket->reference}")
            ->line("{$this->message->author->name} replied to \"{$ticket->title}\".")
            ->action('View Ticket', url("/tickets/{$ticket->id}"));
    }

    public function toArray(object $notifiable): array
    {
        return [
            'type' => 'new_message',
            'ticket_id' => $this->message->ticket_id,
            'message_id' => $this->message->id,
            'organization_id' => $this->message->organization_id,
        ];
    }
}
