<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProductAnalytics extends Model
{
    use HasFactory;

    protected $fillable = [
        'product_id',
        'views_count',
        'buy_clicks_count',
        'whatsapp_clicks_count',
    ];

    protected $casts = [
        'views_count' => 'integer',
        'buy_clicks_count' => 'integer',
        'whatsapp_clicks_count' => 'integer',
    ];

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function incrementViews()
    {
        $this->increment('views_count');
    }

    public function incrementBuyClicks()
    {
        $this->increment('buy_clicks_count');
    }

    public function incrementWhatsappClicks()
    {
        $this->increment('whatsapp_clicks_count');
    }
}
