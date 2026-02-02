<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class SellerVerificationStatusChanged extends Notification
{
    use Queueable;

    protected $title;
    protected $message;
    protected $isVerified;

    /**
     * Create a new notification instance.
     */
    public function __construct(bool $isVerified)
    {
        $this->isVerified = $isVerified;
        $this->title = $isVerified ? 'Seller Account Approved' : 'Seller Account Verification Revoked';
        $this->message = $isVerified 
            ? 'Your seller account has been approved. You can now start selling products.'
            : 'Your seller account verification has been revoked. Please contact support for more information.';
    }

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail', 'database'];
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
                    ->subject($this->title)
                    ->greeting('Hello ' . $notifiable->name)
                    ->line($this->message)
                    ->action('Go to Dashboard', url('/dashboard'))
                    ->line('Thank you for using our marketplace!');
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => $this->title,
            'message' => $this->message,
            'is_verified' => $this->isVerified,
        ];
    }
}
