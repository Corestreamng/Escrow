<?php

namespace App\Notifications;

use App\Models\Sale;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class SaleStatusUpdated extends Notification implements ShouldQueue
{
    use Queueable;

    protected $sale;
    protected $previousStatus;

    public function __construct(Sale $sale, $previousStatus = null)
    {
        $this->sale = $sale;
        $this->previousStatus = $previousStatus;
    }

    public function via($notifiable)
    {
        return ['mail', 'database'];
    }

    public function toMail($notifiable)
    {
        $isAdmin = $notifiable->hasRole('admin');
        $isSeller = $notifiable->id === $this->sale->seller_id;
        $isBuyer = $notifiable->id === $this->sale->buyer_id;

        $statusMessages = [
            'pending' => 'Your order is pending confirmation',
            'confirmed' => 'Your order has been confirmed',
            'shipped' => 'Your order has been shipped',
            'delivered' => 'Your order has been delivered',
            'completed' => 'Your order has been completed',
            'cancelled' => 'Your order has been cancelled',
            'refunded' => 'Your order has been refunded'
        ];

        if ($isAdmin) {
            return (new MailMessage)
                ->subject('Sale Status Updated - Order #' . $this->sale->id)
                ->greeting('Hello Admin!')
                ->line('A sale status has been updated.')
                ->line('**Sale Details:**')
                ->line('Order ID: #' . $this->sale->id)
                ->line('Product: ' . $this->sale->product->title)
                ->line('Previous Status: ' . ucfirst($this->previousStatus ?? 'Unknown'))
                ->line('Current Status: ' . ucfirst($this->sale->status))
                ->line('Total Amount: ₦' . number_format($this->sale->total_amount, 2))
                ->line('Buyer: ' . $this->sale->buyer->name)
                ->line('Seller: ' . $this->sale->seller->name)
                ->action('View Sale Details', url('/admin/sales/' . $this->sale->id))
                ->line('Keep monitoring the transaction progress.');
        } elseif ($isSeller) {
            return (new MailMessage)
                ->subject('Sale Status Updated - Order #' . $this->sale->id)
                ->greeting('Hello ' . $notifiable->name . '!')
                ->line('The status of your sale has been updated.')
                ->line('**Sale Details:**')
                ->line('Order ID: #' . $this->sale->id)
                ->line('Product: ' . $this->sale->product->title)
                ->line('New Status: ' . ucfirst($this->sale->status))
                ->line('Total Amount: ₦' . number_format($this->sale->total_amount, 2))
                ->line('Buyer: ' . $this->sale->buyer->name)
                ->when($this->sale->status === 'completed', function ($mail) {
                    return $mail->line('🎉 Congratulations! This sale has been completed successfully.');
                })
                ->action('View Sale Details', url('/seller/sales/' . $this->sale->id))
                ->line('Thank you for using our marketplace!');
        } else {
            return (new MailMessage)
                ->subject('Order Status Updated - ' . $this->sale->product->title)
                ->greeting('Hello ' . $notifiable->name . '!')
                ->line($statusMessages[$this->sale->status] ?? 'Your order status has been updated.')
                ->line('**Order Details:**')
                ->line('Order ID: #' . $this->sale->id)
                ->line('Product: ' . $this->sale->product->title)
                ->line('New Status: ' . ucfirst($this->sale->status))
                ->line('Total Amount: ₦' . number_format($this->sale->total_amount, 2))
                ->line('Seller: ' . $this->sale->seller->name)
                ->when($this->sale->status === 'completed', function ($mail) {
                    return $mail->line('🎉 Your order has been completed! Don\'t forget to rate your experience.');
                })
                ->when($this->sale->status === 'cancelled', function ($mail) {
                    return $mail->line('We apologize for any inconvenience. Please contact support if you have questions.');
                })
                ->action('View Order Details', url('/sales/' . $this->sale->id))
                ->line('Thank you for shopping with us!');
        }
    }

    public function toArray($notifiable)
    {
        $isAdmin = $notifiable->hasRole('admin');
        $isSeller = $notifiable->id === $this->sale->seller_id;

        if ($isAdmin) {
            $message = 'Sale #' . $this->sale->id . ' status updated to ' . $this->sale->status;
            $actionUrl = '/admin/sales/' . $this->sale->id;
        } elseif ($isSeller) {
            $message = 'Your sale #' . $this->sale->id . ' status updated to ' . $this->sale->status;
            $actionUrl = '/seller/sales/' . $this->sale->id;
        } else {
            $message = 'Your order #' . $this->sale->id . ' status updated to ' . $this->sale->status;
            $actionUrl = '/sales/' . $this->sale->id;
        }

        return [
            'type' => 'sale_status_updated',
            'sale_id' => $this->sale->id,
            'product_title' => $this->sale->product->title,
            'previous_status' => $this->previousStatus,
            'current_status' => $this->sale->status,
            'buyer_name' => $this->sale->buyer->name,
            'seller_name' => $this->sale->seller->name,
            'total_amount' => $this->sale->total_amount,
            'message' => $message,
            'action_url' => $actionUrl
        ];
    }
}
