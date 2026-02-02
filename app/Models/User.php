<?php

namespace App\Models;

use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Spatie\Permission\Traits\HasRoles;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use App\Mail\WelcomeEmail;
use App\Mail\TwoFactorCode;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class User extends Authenticatable implements MustVerifyEmail
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable, HasApiTokens;
    use HasRoles;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'phone',
        'avatar',
        'is_active',
        'two_factor_code',
        'two_factor_expires_at',
        'two_factor_enabled',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
        'two_factor_code',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'is_active' => 'boolean',
            'two_factor_expires_at' => 'datetime',
            'two_factor_enabled' => 'boolean',
        ];
    }

    public function profile(): HasOne
    {
        return $this->hasOne(Profile::class);
    }

    // Alias for backward compatibility
    public function sellerProfile(): HasOne
    {
        return $this->profile();
    }

    public function products(): HasMany
    {
        return $this->hasMany(Product::class, 'seller_id');
    }

    public function ratings(): HasMany
    {
        return $this->hasMany(SellerRating::class, 'seller_id');
    }

    public function getAverageRatingAttribute(): ?float
    {
        return $this->ratings()->avg('rating');
    }

    public function getTotalRatingsAttribute(): int
    {
        return $this->ratings()->count();
    }

    public function getCompletedSalesCountAttribute(): int
    {
        return $this->hasMany(Sale::class, 'seller_id')
            ->where('status', 'completed')
            ->count();
    }

    public function sendEmailVerificationNotification(): void
    {
        // Send verification email to users with 'user' or 'admin' role
        if ($this->hasAnyRole(['user', 'admin'])) {
            $this->notify(new \Illuminate\Auth\Notifications\VerifyEmail);
        }
    }

    protected static function booted(): void
    {
        static::created(function ($user) {


            if ($user->hasRole('seller')) {
    $user->email_verified_at = now();
    $user->save();
}

            // Send welcome email
            Mail::to($user->email)->send(new WelcomeEmail($user));


            // If the user has a seller or admin role, enable 2FA automatically
            if ($user->hasRole('seller') || $user->hasRole('admin')) {
                $user->two_factor_enabled = true;
                $user->save();
            }
        });
    }

    public function sales()
    {
        return $this->hasMany(\App\Models\Sale::class, 'seller_id');
    }
    /**
     * Generate a new two factor code for the user.
     */
    public function generateTwoFactorCode(): void
    {
        $this->timestamps = false;
        $this->two_factor_code = Str::random(8);
        $this->two_factor_expires_at = now()->addMinutes(10);
        $this->save();
    }

    /**
     * Reset the two factor code.
     */
    public function resetTwoFactorCode(): void
    {
        $this->timestamps = false;
        $this->two_factor_code = null;
        $this->two_factor_expires_at = null;
        $this->save();
    }

    /**
     * Send the two factor authentication code to the user.
     */
    public function sendTwoFactorCode(): void
    {
        Mail::to($this->email)->send(new TwoFactorCode($this->two_factor_code));
    }

    /**
     * Determine if the user should bypass email verification.
     */
    public function shouldBypassEmailVerification(): bool
    {
        return $this->hasRole('seller');
    }

    /**
     * Check if the two factor code is valid.
     */
    public function isTwoFactorCodeValid(string $code): bool
    {
        return $this->two_factor_code === $code && $this->two_factor_expires_at > now();
    }
}
