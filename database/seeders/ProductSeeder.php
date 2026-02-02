<?php

namespace Database\Seeders;

use App\Models\Product;
use App\Models\User;
use App\Models\Category;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        // Get sellers using Spatie's permission package
        $sellers = User::role('seller')->get();

        if ($sellers->isEmpty()) {
            // Create a seller if none exists
            $seller = User::create([
                'name' => 'Demo Seller',
                'email' => 'demo.seller@marketplace.com',
                'password' => Hash::make('password'),
                'email_verified_at' => now(),
                'is_active' => true,
            ]);

            $seller->assignRole('seller');
            $sellers = collect([$seller]);
        }

        // Get categories (they should exist from CategorySeeder)
        $categories = Category::all()->keyBy('name');

        $products = [
            [
                'title' => 'iPhone 15 Pro Max',
                'description' => 'Latest iPhone with titanium design, A17 Pro chip, and 48MP camera system. Brand new in box with warranty.',
                'price' => 1199.99,
                'category' => 'Electronics',
                'tags' => ['smartphone', 'apple', 'phone', 'new'],
                'whatsapp_link' => 'https://wa.me/1234567890',
            ],
            [
                'title' => 'MacBook Air M2',
                'description' => 'Powerful MacBook Air with M2 chip, 8GB RAM, 256GB SSD. Perfect for students and professionals.',
                'price' => 999.99,
                'category' => 'Electronics',
                'tags' => ['laptop', 'apple', 'macbook', 'computer'],
                'whatsapp_link' => 'https://wa.me/1234567890',
            ],
            [
                'title' => 'Designer Jeans',
                'description' => 'Premium quality denim jeans from top designer brand. Available in multiple sizes and colors.',
                'price' => 89.99,
                'category' => 'Clothing',
                'tags' => ['jeans', 'denim', 'fashion', 'designer'],
                'whatsapp_link' => 'https://wa.me/1234567890',
            ],
            [
                'title' => 'Organic Garden Soil',
                'description' => 'Premium organic potting soil perfect for vegetables and flowers. 50lb bag covers large garden areas.',
                'price' => 24.99,
                'category' => 'Home & Garden',
                'tags' => ['garden', 'organic', 'soil', 'plants'],
                'whatsapp_link' => 'https://wa.me/1234567890',
            ],
            [
                'title' => 'Professional Soccer Ball',
                'description' => 'FIFA approved soccer ball used in professional matches. Excellent quality and durability.',
                'price' => 49.99,
                'category' => 'Sports',
                'tags' => ['soccer', 'football', 'sports', 'fifa'],
                'whatsapp_link' => 'https://wa.me/1234567890',
            ],
            [
                'title' => 'Web Development Course',
                'description' => 'Complete web development course covering HTML, CSS, JavaScript, and React. Includes project files.',
                'price' => 199.99,
                'category' => 'Books',
                'tags' => ['education', 'web', 'programming', 'course'],
                'whatsapp_link' => 'https://wa.me/1234567890',
            ],
            [
                'title' => 'Graphic Design Services',
                'description' => 'Professional logo design and branding services. Custom designs for businesses and startups.',
                'price' => 299.99,
                'category' => 'Services',
                'tags' => ['design', 'logo', 'branding', 'graphics'],
                'whatsapp_link' => 'https://wa.me/1234567890',
            ],
            [
                'title' => 'Wireless Earbuds',
                'description' => 'High-quality wireless earbuds with noise cancellation and 24-hour battery life.',
                'price' => 159.99,
                'category' => 'Electronics',
                'tags' => ['earbuds', 'wireless', 'audio', 'bluetooth'],
                'whatsapp_link' => 'https://wa.me/1234567890',
            ],
            [
                'title' => 'Gaming Mechanical Keyboard',
                'description' => 'RGB backlit mechanical keyboard with blue switches. Perfect for gaming and typing.',
                'price' => 129.99,
                'category' => 'Electronics',
                'tags' => ['keyboard', 'gaming', 'mechanical', 'rgb'],
                'whatsapp_link' => 'https://wa.me/1234567890',
            ],
            [
                'title' => 'Premium Car Wax',
                'description' => 'Professional grade car wax for long-lasting shine and protection.',
                'price' => 45.99,
                'category' => 'Automotive',
                'tags' => ['car', 'wax', 'automotive', 'detailing'],
                'whatsapp_link' => 'https://wa.me/1234567890',
            ],
        ];

        foreach ($products as $productData) {
            $categoryName = $productData['category'];
            $category = $categories->get($categoryName);

            if (!$category) {
                continue; // Skip if category doesn't exist
            }

            unset($productData['category']);

            Product::firstOrCreate(
                ['title' => $productData['title']],
                array_merge($productData, [
                    'seller_id' => $sellers->random()->id,
                    'category_id' => $category->id,
                    'is_active' => true,
                ])
            );
        }
    }
}
