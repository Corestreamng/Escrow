<?php

            namespace Database\Seeders;

            use App\Models\Category;
            use App\Models\Profile;
            use App\Models\User;
            use Illuminate\Database\Seeder;

            class SellerProfileSeeder extends Seeder
            {
                public function run(): void
                {
                    $sellers = User::role('seller')->get();
                    $categories = Category::all();

                    if ($categories->isEmpty()) {
                        // Create default categories if none exist
                        $this->createDefaultCategories();
                        $categories = Category::all();
                    }

                    $businessTypes = [
                        'Tech Solutions Hub',
                        'Fashion Boutique',
                        'Home & Living Store',
                        'Sports Equipment Center',
                        'Digital Learning Academy',
                        'Creative Services Studio',
                        'Electronics Warehouse',
                        'Garden & Nature Shop'
                    ];

                    $descriptions = [
                        'Professional seller offering quality products with excellent customer service. We pride ourselves on fast shipping and customer satisfaction.',
                        'Trusted marketplace vendor with years of experience. Specializing in authentic products and reliable service.',
                        'Quality first, customer satisfaction always. We offer competitive prices and genuine products.',
                        'Your one-stop shop for premium products. Fast delivery and 100% authentic items guaranteed.',
                        'Dedicated to providing the best shopping experience with quality products and exceptional service.',
                    ];

                    $productTypes = [
                        'Electronics, Smartphones, Laptops, Accessories',
                        'Clothing, Shoes, Bags, Jewelry',
                        'Furniture, Decor, Kitchen Appliances, Bedding',
                        'Sports Gear, Exercise Equipment, Outdoor Goods',
                        'Online Courses, E-books, Educational Materials',
                        'Graphic Design, Web Development, Creative Services',
                        'Computers, Audio Equipment, Gaming Hardware',
                        'Plants, Garden Tools, Outdoor Furniture, Seeds'
                    ];

                    $subcategories = [
                        'Premium', 'Budget-friendly', 'New Arrivals', 'Best Sellers',
                        'Imported', 'Handmade', 'Limited Edition', 'Exclusive'
                    ];

                    foreach ($sellers as $index => $seller) {
                        // Set the category based on the business type index
                        $categoryIndex = $index % count($categories);
                        $category = $categories[$categoryIndex];

                        // Set the product type based on the business type index
                        $productType = $productTypes[$index % count($productTypes)];

                        // Set the subcategory
                        $subcategory = $subcategories[$index % count($subcategories)];

                        if (!$seller->profile) {
                            Profile::create([
                                'user_id' => $seller->id,
                                'business_name' => $businessTypes[$index % count($businessTypes)] . ($index > 7 ? " #{$index}" : ''),
                                'whatsapp_number' => '+234' . str_pad(rand(8000000000, 9999999999), 10, '0', STR_PAD_LEFT),
                                'phone' => '+234' . str_pad(rand(7000000000, 9999999999), 10, '0', STR_PAD_LEFT),
                                'business_description' => $descriptions[array_rand($descriptions)],
                                'address' => $this->generateRandomAddress($index),
                                'city' => $this->getRandomCity(),
                                'state' => $this->getRandomState(),
                                'country' => 'Nigeria',
                                'postal_code' => str_pad(rand(100, 999), 3, '0', STR_PAD_LEFT) . ' ' . str_pad(rand(100, 999), 3, '0', STR_PAD_LEFT),
                                'products_sold' => $productType,
                                'category_id' => $category->id,
                                'subcategory' => $subcategory,
                                'is_verified' => rand(0, 1) ? true : false,
                            ]);
                        } else {
                            // Update existing profiles with the new fields if they're missing
                            $profile = $seller->profile;
                            if (!$profile->products_sold) {
                                $profile->products_sold = $productType;
                            }
                            if (!$profile->category_id) {
                                $profile->category_id = $category->id;
                            }
                            if (!$profile->subcategory) {
                                $profile->subcategory = $subcategory;
                            }
                            if (!$profile->postal_code) {
                                $profile->postal_code = str_pad(rand(100, 999), 3, '0', STR_PAD_LEFT) . ' ' . str_pad(rand(100, 999), 3, '0', STR_PAD_LEFT);
                            }
                            $profile->save();
                        }

                        // Enable 2FA for all sellers
                        if (!$seller->two_factor_enabled) {
                            $seller->two_factor_enabled = true;
                            $seller->save();
                        }
                    }
                }

                private function generateRandomAddress($index): string
                {
                    $streets = ['Main Street', 'Business Avenue', 'Commerce Road', 'Trade Plaza', 'Market Square'];
                    $streetNumber = rand(1, 999);
                    $street = $streets[array_rand($streets)];
                    $suite = $index > 5 ? ", Suite " . chr(65 + ($index % 26)) : '';

                    return "{$streetNumber} {$street}{$suite}";
                }

                private function getRandomCity(): string
                {
                    $cities = ['Lagos', 'Abuja', 'Kano', 'Port Harcourt', 'Ibadan', 'Kaduna', 'Jos', 'Enugu'];
                    return $cities[array_rand($cities)];
                }

                private function getRandomState(): string
                {
                    $states = ['Lagos State', 'FCT Abuja', 'Kano State', 'Rivers State', 'Oyo State', 'Kaduna State', 'Plateau State', 'Enugu State'];
                    return $states[array_rand($states)];
                }

                private function createDefaultCategories(): void
                {
                    $categories = [
                        ['name' => 'Electronics', 'description' => 'Electronic devices and accessories', 'is_active' => true],
                        ['name' => 'Fashion', 'description' => 'Clothing, shoes, and accessories', 'is_active' => true],
                        ['name' => 'Home & Living', 'description' => 'Furniture, decor, and household items', 'is_active' => true],
                        ['name' => 'Sports & Outdoors', 'description' => 'Sports equipment and outdoor gear', 'is_active' => true],
                        ['name' => 'Education', 'description' => 'Books, courses, and educational materials', 'is_active' => true],
                        ['name' => 'Services', 'description' => 'Professional and creative services', 'is_active' => true],
                        ['name' => 'Other', 'description' => 'Miscellaneous items', 'is_active' => true],
                    ];

                    foreach ($categories as $category) {
                        Category::create($category);
                    }
                }
            }
