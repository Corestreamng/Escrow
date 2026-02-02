<?php

namespace Database\Seeders;

use App\Models\Sale;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Seeder;

class SaleSeeder extends Seeder
{
    public function run(): void
    {
        // Get buyers and sellers using Spatie roles
        $buyers = User::role('user')->get();
        $sellers = User::role('seller')->get();
        $products = Product::with('seller')->get();

        if ($buyers->isEmpty() || $products->isEmpty() || $sellers->isEmpty()) {
            return;
        }

        // Create sample sales with various statuses
        $statuses = [Sale::STATUS_PENDING, Sale::STATUS_COMPLETED, Sale::STATUS_CANCELLED];

        for ($i = 1; $i <= 50; $i++) {
            $product = $products->random();
            $buyer = $buyers->random();
            $quantity = rand(1, 3);
            $status = $statuses[array_rand($statuses)];
            $createdAt = now()->subDays(rand(1, 90));

            Sale::create([
                'buyer_id' => $buyer->id,
                'seller_id' => $product->seller_id,
                'product_id' => $product->id,
                'status' => $status,
                'quantity' => $quantity,
                'total_amount' => $product->price * $quantity,
                'seller_remarks' => $this->getRandomRemarks($status),
                'whatsapp_clicked_at' => rand(0, 1) ? $createdAt->addMinutes(rand(5, 60)) : null,
                'created_at' => $createdAt,
                'updated_at' => $status === Sale::STATUS_COMPLETED ? $createdAt->addDays(rand(1, 7)) : $createdAt,
            ]);
        }
    }

    private function getRandomRemarks($status): ?string
    {
        $remarks = [
            Sale::STATUS_PENDING => [
                'Order received, processing now',
                'Waiting for payment confirmation',
                'Item being prepared for shipment',
                null,
            ],
            Sale::STATUS_COMPLETED => [
                'Order completed successfully',
                'Item delivered and received',
                'Great transaction, thank you!',
                'Customer satisfied with product',
                'Smooth transaction completed',
            ],
            Sale::STATUS_CANCELLED => [
                'Customer requested cancellation',
                'Item out of stock',
                'Payment not received',
                'Customer changed mind',
                null,
            ],
        ];

        $statusRemarks = $remarks[$status] ?? [null];
        return $statusRemarks[array_rand($statusRemarks)];
    }
}
