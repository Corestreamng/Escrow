<?php

            namespace App\Http\Controllers\Auth;

            use App\Http\Controllers\Controller;
            use App\Models\Category;
            use App\Models\Subcategory;
            use App\Models\Profile;
            use App\Models\User;
            use Illuminate\Auth\Events\Registered;
            use Illuminate\Http\RedirectResponse;
            use Illuminate\Http\Request;
            use Illuminate\Support\Facades\Auth;
            use Illuminate\Support\Facades\Hash;
            use Illuminate\Validation\Rules;
            use Illuminate\Validation\ValidationException;
            use Inertia\Inertia;
            use Inertia\Response;

            class RegisteredUserController extends Controller
            {
                /**
                 * Display the registration view.
                 */
                public function create(): Response
                {
                    // Get active categories and subcategories with category relationship for seller registration form
                    $categories = Category::where('is_active', true)->get(['id', 'name']);
                    $subcategories = Subcategory::where('is_active', true)
                        ->with('category:id,name')
                        ->get(['id', 'name', 'category_id']);

                    return Inertia::render('Auth/Register', [
                        'categories' => $categories,
                        'subcategories' => $subcategories,
                    ]);
                }

                /**
                 * Handle an incoming registration request.
                 *
                 * @throws \Illuminate\Validation\ValidationException
                 */
                public function store(Request $request): RedirectResponse
                {
                    $baseValidation = [
                        'name' => 'required|string|max:255',
                        'email' => 'required|string|lowercase|email|max:255|unique:'.User::class,
                        'password' => ['required', 'confirmed', Rules\Password::defaults()],
                        'account_type' => 'required|in:user,seller',
                        'phone' => 'required|string|max:20|unique:users',
                    ];

                    $sellerValidation = [];
                    if ($request->account_type === 'seller') {
                        $sellerValidation = [
                            'business_name' => 'required|string|max:255',
                            'business_description' => 'required|string|max:1000',
                            'products_sold' => 'required|string|max:255',
                            'category_id' => 'required|exists:categories,id',
                            'subcategory_id' => 'required|exists:subcategories,id',
                            'whatsapp_number' => 'required|string|max:20',
                            'address' => 'required|string|max:500',
                            'city' => 'required|string|max:100',
                            'state' => 'required|string|max:100',
                            'postal_code' => 'required|string|max:20',
                        ];
                    }

                    $validatedData = $request->validate(array_merge($baseValidation, $sellerValidation));

                    // Check if phone number already exists
                    if (User::where('phone', $validatedData['phone'])->exists()) {
                        throw ValidationException::withMessages([
                            'phone' => ['This phone number is already registered. One phone number can only be used for one account.'],
                        ]);
                    }

                    $user = User::create([
                        'name' => $validatedData['name'],
                        'email' => $validatedData['email'],
                        'phone' => $validatedData['phone'],
                        'password' => Hash::make($validatedData['password']),
                        'is_active' => true,
                    ]);

                    // Assign role based on account type using Spatie
                    $roleName = $validatedData['account_type'] === 'seller' ? 'seller' : 'user';
                    $user->assignRole($roleName);

                    // Create seller profile if seller account
                    if ($validatedData['account_type'] === 'seller') {
                        Profile::create([
                            'user_id' => $user->id,
                            'business_name' => $validatedData['business_name'],
                            'business_description' => $validatedData['business_description'],
                            'products_sold' => $validatedData['products_sold'],
                            'category_id' => $validatedData['category_id'],
                            'subcategory_id' => $validatedData['subcategory_id'], // Fixed field name
                            'whatsapp_number' => $validatedData['whatsapp_number'],
                            'address' => $validatedData['address'],
                            'city' => $validatedData['city'],
                            'state' => $validatedData['state'],
                            'postal_code' => $validatedData['postal_code'],
                            'country' => 'Nigeria',  // Default country
                            'is_approved' => false,  // Seller needs to be approved by admin
                        ]);
                    }

                    event(new Registered($user));

                    Auth::login($user);

                    if ($validatedData['account_type'] === 'seller') {
                        // Redirect to dashboard with approval pending message for sellers
                        return redirect()->route('dashboard')
                            ->with('info', 'Thank you for registering as a seller. Your account is pending approval. You will be notified when your account is approved.');
                    }
                    
                    return redirect()->route('dashboard');
                }
            }
