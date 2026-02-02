<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            [
                'name' => 'Electronics',
                'description' => 'Electronic devices and gadgets',
                'icon' => 'laptop',
                'is_active' => true,
            ],
            [
                'name' => 'Clothing',
                'description' => 'Fashion and clothing items',
                'icon' => 'shirt',
                'is_active' => true,
            ],
            [
                'name' => 'Home & Garden',
                'description' => 'Home improvement and gardening',
                'icon' => 'home',
                'is_active' => true,
            ],
            [
                'name' => 'Sports',
                'description' => 'Sports equipment and gear',
                'icon' => 'football',
                'is_active' => true,
            ],
            [
                'name' => 'Books',
                'description' => 'Books and educational materials',
                'icon' => 'book',
                'is_active' => true,
            ],
            [
                'name' => 'Services',
                'description' => 'Professional services',
                'icon' => 'briefcase',
                'is_active' => true,
            ],
            [
                'name' => 'Automotive',
                'description' => 'Cars, motorcycles and auto parts',
                'icon' => 'car',
                'is_active' => true,
            ],
            [
                'name' => 'Health & Beauty',
                'description' => 'Health and beauty products',
                'icon' => 'heart',
                'is_active' => true,
            ],
        ];

        foreach ($categories as $categoryData) {
            Category::firstOrCreate(
                ['name' => $categoryData['name']],
                $categoryData
            );
        }
    }
}
