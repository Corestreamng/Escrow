<?php

namespace App\Notifications;

use App\Models\Product;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ProductCreated extends Notification implements ShouldQueue
{
    use Queueable;

    protected $product;

    public function __construct(Product $product)
    {
        $this->product = $product;
    }

    public function via($notifiable)
    {
        return ['mail', 'database'];
    }

    public function toMail($notifiable)
    {
        $isAdmin = $notifiable->hasRole('admin');
        $isSeller = $notifiable->id === $this->product->seller_id;

        if ($isAdmin) {
            return (new MailMessage)
                ->subject('New Product Added - ' . $this->product->title)
                ->greeting('Hello Admin!')
                ->line('A new product has been added to the marketplace.')
                ->line('**Product Details:**')
                ->line('Title: ' . $this->product->title)
                ->line('Price: ₦' . number_format($this->product->price, 2))
                ->line('Category: ' . $this->product->category->name)
                ->line('Seller: ' . $this->product->seller->name)
                ->line('Added on: ' . $this->product->created_at->format('F j, Y \a\t g:i A'))
                ->action('View Product', url('/admin/products/' . $this->product->id))
                ->line('Please review the product for approval if necessary.');
        } else {
            return (new MailMessage)
                ->subject('Product Created Successfully - ' . $this->product->title)
                ->greeting('Hello ' . $notifiable->name . '!')
                ->line('Your product has been successfully added to the marketplace.')
                ->line('**Product Details:**')
                ->line('Title: ' . $this->product->title)
                ->line('Price: ₦' . number_format($this->product->price, 2))
                ->line('Category: ' . $this->product->category->name)
                ->line('Status: ' . ($this->product->is_active ? 'Active' : 'Pending Review'))
                ->action('View Your Product', url('/products/' . $this->product->id))
                ->line('Your product is now live and visible to customers!');
        }
    }

    public function toArray($notifiable)
    {
        $isAdmin = $notifiable->hasRole('admin');

        return [
            'type' => 'product_created',
            'product_id' => $this->product->id,
            'product_title' => $this->product->title,
            'seller_name' => $this->product->seller->name,
            'price' => $this->product->price,
            'category' => $this->product->category->name,
            'message' => $isAdmin
                ? 'New product "' . $this->product->title . '" added by ' . $this->product->seller->name
                : 'Your product "' . $this->product->title . '" has been created successfully',
            'action_url' => $isAdmin
                ? '/admin/products/' . $this->product->id
                : '/products/' . $this->product->id
        ];
    }
}
