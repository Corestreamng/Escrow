<?php

namespace App\Notifications;

use App\Models\SellerRating;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ProductRated extends Notification implements ShouldQueue
{
    use Queueable;

    protected $rating;

    public function __construct(SellerRating $rating)
    {
        $this->rating = $rating;
    }

    public function via($notifiable)
    {
        return ['mail', 'database'];
    }

    public function toMail($notifiable)
    {
        $isAdmin = $notifiable->hasRole('admin');
        $isSeller = $notifiable->id === $this->rating->seller_id;

        $starRating = str_repeat('⭐', $this->rating->rating) . str_repeat('☆', 5 - $this->rating->rating);

        if ($isAdmin) {
            return (new MailMessage)
                ->subject('New Rating Submitted - ' . $this->rating->seller->name)
                ->greeting('Hello Admin!')
                ->line('A new rating has been submitted on the marketplace.')
                ->line('**Rating Details:**')
                ->line('Seller: ' . $this->rating->seller->name)
                ->line('Buyer: ' . $this->rating->buyer->name)
                ->line('Rating: ' . $starRating . ' (' . $this->rating->rating . '/5)')
                ->when($this->rating->comment, function ($mail) {
                    return $mail->line('Comment: "' . $this->rating->comment . '"');
                })
                ->line('Product: ' . ($this->rating->sale->product->title ?? 'N/A'))
                ->line('Submitted on: ' . $this->rating->created_at->format('F j, Y \a\t g:i A'))
                ->action('View Rating Details', url('/admin/sellers/' . $this->rating->seller_id))
                ->line('Monitor ratings to maintain marketplace quality.');
        } else {
            return (new MailMessage)
                ->subject('New Rating Received - ' . $starRating)
                ->greeting('Hello ' . $notifiable->name . '!')
                ->line('You have received a new rating from a customer!')
                ->line('**Rating Details:**')
                ->line('Rating: ' . $starRating . ' (' . $this->rating->rating . '/5)')
                ->when($this->rating->comment, function ($mail) {
                    return $mail->line('Comment: "' . $this->rating->comment . '"');
                })
                ->line('Product: ' . ($this->rating->sale->product->title ?? 'N/A'))
                ->line('Buyer: ' . $this->rating->buyer->name)
                ->line('Submitted on: ' . $this->rating->created_at->format('F j, Y \a\t g:i A'))
                ->when($this->rating->rating >= 4, function ($mail) {
                    return $mail->line('🎉 Great job! Keep up the excellent service.');
                })
                ->when($this->rating->rating <= 2, function ($mail) {
                    return $mail->line('💡 Consider reaching out to understand how you can improve.');
                })
                ->action('View Your Ratings', url('/seller/profile'))
                ->line('Thank you for providing quality service to our customers!');
        }
    }

    public function toArray($notifiable)
    {
        $isAdmin = $notifiable->hasRole('admin');

        if ($isAdmin) {
            $message = 'New ' . $this->rating->rating . '-star rating for ' . $this->rating->seller->name . ' by ' . $this->rating->buyer->name;
            $actionUrl = '/admin/sellers/' . $this->rating->seller_id;
        } else {
            $message = 'You received a ' . $this->rating->rating . '-star rating from ' . $this->rating->buyer->name;
            $actionUrl = '/seller/profile';
        }

        return [
            'type' => 'product_rated',
            'rating_id' => $this->rating->id,
            'seller_name' => $this->rating->seller->name,
            'buyer_name' => $this->rating->buyer->name,
            'rating' => $this->rating->rating,
            'comment' => $this->rating->comment,
            'product_title' => $this->rating->sale->product->title ?? null,
            'message' => $message,
            'action_url' => $actionUrl
        ];
    }
}
