<?php

    namespace App\Models;

    use Illuminate\Database\Eloquent\Factories\HasFactory;
    use Illuminate\Database\Eloquent\Model;
    use Illuminate\Database\Eloquent\Relations\BelongsTo;
    use Illuminate\Database\Eloquent\Relations\HasMany;
    use Illuminate\Database\Eloquent\Relations\HasOne;

    class Product extends Model
    {
        use HasFactory;

        protected $fillable = [
            'title',
            'description',
            'price',
            'image',
            'category_id',
            'subcategory_id',
            'tags',
            'is_active',
            'whatsapp_link',
            'seller_id',
        ];

        protected $casts = [
            'is_active' => 'boolean',
            'price' => 'decimal:2',
            'tags' => 'array', // Add this line to cast tags as array
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];

        public function seller(): BelongsTo
        {
            return $this->belongsTo(User::class, 'seller_id');
        }

        public function category(): BelongsTo
        {
            return $this->belongsTo(Category::class);
        }

        public function subcategory(): BelongsTo
        {
            return $this->belongsTo(Subcategory::class);
        }

        public function sales(): HasMany
        {
            return $this->hasMany(Sale::class);
        }

        public function analytics(): HasOne
        {
            return $this->hasOne(ProductAnalytics::class);
        }

        public function getAnalytics()
        {
            return $this->analytics()->firstOrCreate(['product_id' => $this->id]);
        }

        public function scopeActive($query)
        {
            return $query->where('is_active', true);
        }

        public function scopeByCategory($query, $categoryId)
        {
            return $query->where('category_id', $categoryId);
        }

        public function scopeBySubcategory($query, $subcategoryId)
        {
            return $query->where('subcategory_id', $subcategoryId);
        }

        /**
         * Scope a query to only include products from verified sellers.
         *
         * @param  \Illuminate\Database\Eloquent\Builder  $query
         * @return \Illuminate\Database\Eloquent\Builder
         */
       public function scopeFromApprovedSellers($query)
{
    return $query->whereHas('seller.profile', function ($q) {
        $q->where('is_approved', true);
    });
}
    }
