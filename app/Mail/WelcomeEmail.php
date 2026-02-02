<?php

namespace App\Mail;

use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class WelcomeEmail extends Mailable
{
    use Queueable, SerializesModels;

    public $user;
    public $isSeller;

    public function __construct(User $user)
    {
        $this->user = $user;
        $this->isSeller = $user->hasRole('seller');
    }

    public function build()
    {
        return $this->markdown('emails.welcome')
                    ->subject($this->isSeller
                        ? 'Welcome to ' . config('app.name') . ' - Seller Account'
                        : 'Welcome to ' . config('app.name'));
    }
}
