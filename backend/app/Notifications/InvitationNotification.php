<?php

namespace App\Notifications;

use App\Models\Invitation;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class InvitationNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(public readonly Invitation $invitation) {}

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $url = url("/invitations/{$this->invitation->token}");

        return (new MailMessage)
            ->subject('You have been invited to join HelpDesk')
            ->line("You've been invited to join as {$this->invitation->role}.")
            ->action('Accept Invitation', $url)
            ->line("This invitation expires on {$this->invitation->expires_at->toDayDateTimeString()}.");
    }
}
