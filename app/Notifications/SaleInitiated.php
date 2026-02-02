<?php

namespace App\Notifications;

use App\Models\Sale;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class SaleInitiated extends Notification implements ShouldQueue
{
    use Queueable;

    protected $sale;

    public function __construct(Sale $sale)
    {
        $this->sale = $sale;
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

        if ($isAdmin) {
            return (new MailMessage)
                ->subject('New Sale Initiated - Order #' . $this->sale->id)
                ->greeting('Hello Admin!')
                ->line('A new Item purchase has been initiated on the marketplace.')
                ->line('**Item Details:**')
                ->line('Order ID: #' . $this->sale->id)
                ->line('Product: ' . $this->sale->product->title)
                ->line('Total Amount: ₦' . number_format($this->sale->total_amount, 2))
                ->line('Buyer: ' . $this->sale->buyer->name)
                ->line('Seller: ' . $this->sale->seller->name)
                ->line('Status: ' . ucfirst($this->sale->status))
                ->line('Initiated on: ' . $this->sale->created_at->format('F j, Y \a\t g:i A'))
                ->action('View Purchase Details', url('/admin/sales/' . $this->sale->id))
                ->line('Monitor the sale progress and assist if needed.');
        }
//        elseif ($isSeller) {
//            return (new MailMessage)
//                ->subject('New Sale for Your Product - ' . $this->sale->product->title)
//                ->greeting('Hello ' . $notifiable->name . '!')
//                ->line('Great news! Someone wants to buy your product.')
//                ->line('**Sale Details:**')
//                ->line('Order ID: #' . $this->sale->id)
//                ->line('Product: ' . $this->sale->product->title)
//                ->line('Quantity: ' . $this->sale->quantity)
//                ->line('Total Amount: ₦' . number_format($this->sale->total_amount, 2))
//                ->line('Buyer: ' . $this->sale->buyer->name)
//                ->line('Contact: ' . ($this->sale->buyer->profile->phone ?? 'Not provided'))
//                ->action('View Sale Details', url('/seller/sales/' . $this->sale->id))
//                ->line('You will be notified when the buyer completes their payment.');
//        }
        else {
            return (new MailMessage)
                ->subject('Purchase Initiated - ' . $this->sale->product->title)
                ->greeting('Hello ' . $notifiable->name . '!')
                ->line('Your purchase request has been submitted successfully.')
                ->line('**Purchase Details:**')
                ->line('Order ID: #' . $this->sale->id)
                ->line('Product: ' . $this->sale->product->title)
                ->line('Total Amount: ₦' . number_format($this->sale->total_amount, 2))
                ->action('View Purchase Details', url('/sales/' . $this->sale->id))
                ->line('Complete and Process your payment securely through the escrowtrustly payment system.')
                ->line('You will be Contacted after Payment is confirmed to arrange delivery.');
        }
    }

    public function toArray($notifiable)
    {
        $isAdmin = $notifiable->hasRole('admin');
        $isSeller = $notifiable->id === $this->sale->seller_id;

        if ($isAdmin) {
            $message = 'New sale initiated for "' . $this->sale->product->title . '" by ' . $this->sale->buyer->name;
            $actionUrl = '/admin/sales/' . $this->sale->id;
        } elseif ($isSeller) {
            $message = 'New sale for your product "' . $this->sale->product->title . '"';
            $actionUrl = '/seller/sales/' . $this->sale->id;
        } else {
            $message = 'Your purchase request for "' . $this->sale->product->title . '" has been submitted';
            $actionUrl = '/sales/' . $this->sale->id;
        }

        return [
            'type' => 'sale_initiated',
            'sale_id' => $this->sale->id,
            'product_title' => $this->sale->product->title,
            'buyer_name' => $this->sale->buyer->name,
            'seller_name' => $this->sale->seller->name,
            'total_amount' => $this->sale->total_amount,
            'quantity' => $this->sale->quantity,
            'message' => $message,
            'action_url' => $actionUrl
        ];
    }
}
