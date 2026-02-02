<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class SellerApprovalStatusChanged extends Notification
{
    use Queueable;

    protected $isApproved;

    /**
     * Create a new notification instance.
     */
    public function __construct(bool $isApproved)
    {
        $this->isApproved = $isApproved;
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
        if ($this->isApproved) {
            return (new MailMessage)
                ->subject('Seller Account Approved')
                ->greeting('Hello ' . $notifiable->name . '!')
                ->line('Your seller account has been approved.')
                ->line('You can now add products to the marketplace.')
                ->action('Start Selling', url('/seller/products/create'))
                ->line('Thank you for using our platform!');
        } else {
            return (new MailMessage)
                ->subject('Seller Account Approval Revoked')
                ->greeting('Hello ' . $notifiable->name . '!')
                ->line('Your seller account approval has been revoked.')
                ->line('Please contact our support team for more information.')
                ->line('Thank you for your understanding.');
        }
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        $message = $this->isApproved
            ? 'Your seller account has been approved. You can now add products.'
            : 'Your seller account approval has been revoked.';
            
        return [
            'title' => $this->isApproved ? 'Seller Account Approved' : 'Seller Account Approval Revoked',
            'message' => $message,
            'action_url' => $this->isApproved ? '/products/create' : '/contact'
        ];
    }
}