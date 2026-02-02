<?php

        namespace App\Http\Controllers;

        use App\Models\Category;
        use App\Models\Profile;
        use Illuminate\Http\Request;
        use Illuminate\Support\Facades\Auth;
        use Inertia\Inertia;

        class SellerProfileController extends Controller
        {
            public function create()
            {
                $user = Auth::user();

                if ($user->profile && $user->profile->business_name) {
                    return redirect()->route('dashboard')->with('info', 'You have already completed your seller profile.');
                }

                // Get categories for dropdown
                $categories = Category::where('is_active', true)->get(['id', 'name']);

                return Inertia::render('Seller/Profile/Create', [
                    'categories' => $categories,
                ]);
            }

            public function store(Request $request)
            {
                $user = Auth::user();

                $validated = $request->validate([
                    'business_name' => 'required|string|max:255',
                    'whatsapp_number' => 'required|string|max:20',
                    'phone' => 'nullable|string|max:20',
                    'address' => 'required|string|max:500',
                    'city' => 'required|string|max:100',
                    'state' => 'required|string|max:100',
                    'business_description' => 'nullable|string|max:1000',
                    'products_sold' => 'required|string|max:255',
                    'category_id' => 'required|exists:categories,id',
                    'subcategory' => 'required|string|max:255',
                    'postal_code' => 'required|string|max:20',
                ]);

                // Create or update profile
                $profile = $user->profile ?: new Profile(['user_id' => $user->id]);
                $profile->fill(array_merge($validated, ['country' => 'Nigeria']));
                $profile->save();

                return redirect()->route('dashboard')->with('success', 'Seller profile created successfully!');
            }

            public function edit()
            {
                $user = Auth::user();
                
                if (!$user->hasRole('seller')) {
                    return redirect()->route('dashboard')->with('error', 'Only sellers can access this page.');
                }

                $sellerProfile = $user->profile;
                
                if (!$sellerProfile) {
                    return redirect()->route('seller.profile.create')
                        ->with('info', 'Please complete your seller profile first.');
                }

                // Load categories and subcategories
                $categories = \App\Models\Category::where('is_active', true)->get(['id', 'name']);
                $subcategories = \App\Models\Subcategory::where('is_active', true)->get(['id', 'name', 'category_id']);

                // Load the profile with relationships
                $sellerProfile->load(['category', 'subcategory']);

                return Inertia::render('Seller/Profile/Edit', [
                    'sellerProfile' => $sellerProfile,
                    'categories' => $categories,
                    'subcategories' => $subcategories,
                ]);
            }

            public function update(Request $request)
            {
                $user = Auth::user();
                $profile = $user->profile;

                if (!$profile) {
                    return redirect()->route('seller.profile.create');
                }

                $validated = $request->validate([
                    'business_name' => 'required|string|max:255',
                    'whatsapp_number' => 'required|string|max:20',
                    'phone' => 'nullable|string|max:20',
                    'address' => 'required|string|max:500',
                    'city' => 'required|string|max:100',
                    'state' => 'required|string|max:100',
                    'business_description' => 'nullable|string|max:1000',
                    'products_sold' => 'required|string|max:255',
                    'postal_code' => 'required|string|max:20',
                ]);

                $profile->update($validated);

                return redirect()->back()->with('success', 'Seller profile updated successfully!');
            }
        }
