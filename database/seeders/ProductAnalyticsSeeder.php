<?php

namespace Database\Seeders;

use App\Models\Product;
use App\Models\ProductAnalytics;
use Illuminate\Database\Seeder;

class ProductAnalyticsSeeder extends Seeder
{
    public function run(): void
    {
        $products = Product::all();

        foreach ($products as $product) {
            // Generate realistic analytics data
            $viewsCount = rand(50, 1000);
            $whatsappClicksCount = rand(5, intval($viewsCount * 0.3)); // 5-30% of views
            $buyClicksCount = rand(1, intval($whatsappClicksCount * 0.5)); // Up to 50% of WhatsApp clicks

            ProductAnalytics::firstOrCreate(
                ['product_id' => $product->id],
                [
                    'views_count' => $viewsCount,
                    'buy_clicks_count' => $buyClicksCount,
                    'whatsapp_clicks_count' => $whatsappClicksCount,
                ]
            );
        }
    }
}
