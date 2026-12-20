<?php

namespace App\Notifications;

use App\Models\Ticket;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class SlaDeadlineWarningNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(public readonly Ticket $ticket, public readonly bool $isOverdue = false) {}

    public function via(object $notifiable): array
    {
        return config('mail.notifications_enabled', true) ? ['database', 'mail'] : ['database'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $subject = $this->isOverdue
            ? "Ticket #{$this->ticket->reference} is OVERDUE"
            : "Ticket #{$this->ticket->reference} approaching SLA deadline";

        return (new MailMessage)->subject($subject)
            ->line($this->isOverdue
                ? 'This ticket has breached its SLA resolution deadline.'
                : 'This ticket is approaching its SLA resolution deadline.')
            ->action('View Ticket', url("/tickets/{$this->ticket->id}"));
    }

    public function toArray(object $notifiable): array
    {
        return [
            'type' => $this->isOverdue ? 'sla_overdue' : 'sla_warning',
            'ticket_id' => $this->ticket->id,
            'organization_id' => $this->ticket->organization_id,
        ];
    }
}
