<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\Category;
use App\Models\Profile;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\SubCategory;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;

class ProductController extends Controller
{
    use AuthorizesRequests;

    public function index(Request $request)
    {
        // Start with base query - eager load with specific columns for efficiency
        $query = Product::select('products.*')
            ->with([
                'seller:id,name',
                'seller.profile:id,user_id,city,state,country,is_approved',
                'category:id,name'
            ])
            ->where('is_active', true)
            ->FromApprovedSellers();
    
        if ($request->filled('category')) {
            $query->where('category_id', $request->category);
        }
    
        // Enhanced search functionality - More efficient by using a single search term variable
        if ($request->filled('search')) {
            $searchTerm = '%' . $request->search . '%';
            $query->where(function ($q) use ($searchTerm) {
                $q->where('title', 'like', $searchTerm)
                  ->orWhere('description', 'like', $searchTerm)
                  ->orWhereHas('category', function ($q) use ($searchTerm) {
                      $q->where('name', 'like', $searchTerm);
                  })
                  // Search by seller location with efficient query
                  ->orWhereHas('seller.profile', function ($q) use ($searchTerm) {
                      $q->where('city', 'like', $searchTerm)
                        ->orWhere('state', 'like', $searchTerm)
                        ->orWhere('country', 'like', $searchTerm);
                  });
            });
        }
    
        // Optimized location-specific filter using a subquery
        if ($request->filled('location')) {
            // Remove extra spaces and standardize format for better matching
            $locationInput = trim($request->location);
            
            // Cache the location terms to avoid repeated operations
            $locationTerms = array_map('trim', explode(',', $locationInput));

            $query->whereHas('seller.profile', function ($q) use ($locationTerms, $locationInput) {
                $q->where(function($subQuery) use ($locationTerms, $locationInput) {
                    // Create a boolean flag to avoid redundant queries
                    $addedFullSearch = false;
                    
                    // Build an optimized search condition
                    foreach ($locationTerms as $term) {
                        if (!empty($term)) {
                            $termPattern = '%' . $term . '%';
                            $subQuery->orWhere('city', 'like', $termPattern)
                                     ->orWhere('state', 'like', $termPattern)
                                     ->orWhere('country', 'like', $termPattern);
                            
                            // Add full location search only once for efficiency
                            if (!$addedFullSearch) {
                                $subQuery->orWhereRaw("CONCAT_WS(', ', city, state, country) LIKE ?", ['%' . $locationInput . '%']);
                                $addedFullSearch = true;
                            }
                        }
                    }
                });
            });
        }
    
        // Randomize results for fair exposure but use database-optimized approach
        $query->inRandomOrder();
    
        // Execute the query and paginate the results
        $products = $query->paginate(12);
        
        // Get categories with minimal data for the filter dropdown
        $categories = Category::where('is_active', true)->get(['id', 'name']);
    
        // Get unique seller locations with a more efficient query
        $locations = $this->getOptimizedLocationsList();
    
        return Inertia::render('Products/Index', [
            'products' => $products,
            'categories' => $categories,
            'locations' => $locations,
            'filters' => $request->only(['category', 'search', 'location']),
        ]);
    }
    
    /**
     * Get optimized list of locations using a single database query
     * 
     * @return \Illuminate\Support\Collection
     */
    private function getOptimizedLocationsList()
    {
        // The raw expression for the location string
        $locationExpression = "NULLIF(CONCAT_WS(', ', NULLIF(city, ''), NULLIF(state, ''), NULLIF(country, '')), '')";

        // Use raw SQL for better performance on location concatenation
        return DB::table('profiles')
            ->select(DB::raw("DISTINCT {$locationExpression} as location"))
            ->join('users', 'profiles.user_id', '=', 'users.id')
            ->join('model_has_roles', function ($join) {
                $join->on('users.id', '=', 'model_has_roles.model_id')
                    ->where('model_has_roles.model_type', \App\Models\User::class);
            })
            ->join('roles', function ($join) {
                $join->on('model_has_roles.role_id', '=', 'roles.id')
                    ->where('roles.name', '=', 'seller');
            })
            ->join('products', 'users.id', '=', 'products.seller_id')
            ->whereNotNull('city')
            ->where('users.is_active', true)
            ->where('products.is_active', true)
            ->whereNotNull(DB::raw($locationExpression))
            ->orderBy(DB::raw($locationExpression))
            ->get()
            ->map(function ($item) {
                return [
                    'value' => $item->location,
                    'label' => $item->location
                ];
            });
    }
    public function show(Product $product)
    {
        $product->load([
            'seller.profile',
            'seller.ratings',
            'category',
            'analytics'
        ]);

        // Ensure tags is always an array
        if (!is_array($product->tags)) {
            $product->tags = $product->tags ? json_decode($product->tags, true) ?? [] : [];
        }

        return Inertia::render('Products/Show', [
            'product' => $product,
        ]);
    }

    //Get all seller products
    public function indexBySeller(Request $request)
    {
        $query = Product::with(['seller', 'category'])->where('seller_id', Auth::id());

        if ($request->filled('category')) {
            $query->where('category_id', $request->category);
        }

        if ($request->filled('search')) {
            $query->where(function ($q) use ($request) {
                $q->where('title', 'like', '%' . $request->search . '%')
                    ->orWhere('description', 'like', '%' . $request->search . '%');
            });
        }

        $products = $query->paginate(12);
        $categories = Category::where('is_active', true)->get(['id', 'name']);

        return Inertia::render('Seller/Products/Index', [
            'products' => $products,
            'categories' => $categories,
            'filters' => $request->only(['category', 'search']),
        ]);
    }

    public function view(Product $product)
    {
        $this->authorize('view', $product);

        $product->load(['seller', 'category']);

        return Inertia::render('Products/View', [
            'product' => $product,
        ]);
    }

    public function create()
    {
        $user = Auth::user();
        
        // Check if user is seller and has a profile
        $sellerProfile = null;
        if ($user->hasRole('seller')) {
            $profile = $user->profile()->with(['category', 'subcategory'])->first();
            
            if (!$profile) {
                return redirect()->route('seller.profile.create')
                    ->with('error', 'Please complete your seller profile first.');
            }
            
            $sellerProfile = $profile;
        }

        // Get categories
        $categories = Category::where('is_active', true)->get(['id', 'name']);
        
        // Get subcategories - filter by seller's category if they have one
        $subcategoriesQuery = \App\Models\Subcategory::where('is_active', true);
        
        if ($sellerProfile && $sellerProfile->category_id) {
            $subcategoriesQuery->where('category_id', $sellerProfile->category_id);
        }
        
        $subcategories = $subcategoriesQuery->get(['id', 'name', 'category_id']);

        // Get current product count for the seller
        $currentProductCount = 0;
        $maxProductLimit = 3;
        
        if ($user->hasRole('seller')) {
            $currentProductCount = Product::where('seller_id', $user->id)->count();
        }

        return Inertia::render('Products/Create', [
            'categories' => $categories,
            'subcategories' => $subcategories,
            'sellerProfile' => $sellerProfile,
            'currentProductCount' => $currentProductCount,
            'maxProductLimit' => $maxProductLimit,
        ]);
    }

    public function store(Request $request)
    {
        $this->authorize('create', Product::class);

        // Check if seller is verified
        if (Auth::user()->hasRole('seller')) {
            $profile = Auth::user()->profile()->with(['category', 'subcategory'])->first();
            
            // Check if profile exists and is approved
            if (!$profile || !$profile->is_approved) {
                return back()->withErrors(['verification' => 'Your seller account needs to be approved before you can list products. Please wait for admin approval.']);
            }
            
            // Check if seller already has 3 products (restriction for sellers)
            $currentProductCount = Product::where('seller_id', Auth::id())->count();
            if ($currentProductCount >= 3) {
                return back()->withErrors(['limit' => 'You have reached the maximum limit of 3 products. Please delete an existing product to add a new one.']);
            }
            
            // Use seller profile's category and subcategory if they exist
            $profileCategoryId = $profile->category_id;
            $profileSubcategoryId = $profile->subcategory_id;
        }

        // Determine subcategory validation rule based on seller profile
        $subcategoryRule = 'required|exists:subcategories,id';
        if (Auth::user()->hasRole('seller') && isset($profile) && !$profile->subcategory_id) {
            $subcategoryRule = 'nullable|exists:subcategories,id';
        }

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'price' => 'required|numeric|min:0',
            'category_id' => Auth::user()->hasRole('seller') ? 'sometimes|exists:categories,id' : 'required|exists:categories,id',
            'subcategory_id' => $subcategoryRule,
            'tags' => 'nullable|array',
            'image' => 'required|image|mimes:jpeg,png,jpg,gif|max:10240', // 10MB limit instead of 5MB
        ]);

        // For sellers, use their profile category and subcategory
        if (Auth::user()->hasRole('seller')) {
            $validated['category_id'] = $profileCategoryId ?? $validated['category_id'] ?? null;
            $validated['subcategory_id'] = $profileSubcategoryId ?? $validated['subcategory_id'] ?? null;
            
            // Ensure category is set
            if (empty($validated['category_id'])) {
                return back()->withErrors(['category_id' => 'A category is required. Please update your seller profile with a category.']);
            }
        }

        // Validate subcategory belongs to selected category if provided
        if (!empty($validated['subcategory_id'])) {
            $subcategory = \App\Models\Subcategory::find($validated['subcategory_id']);
            if ($subcategory && $subcategory->category_id != $validated['category_id']) {
                return back()->withErrors(['subcategory_id' => 'Selected subcategory does not belong to the selected category.']);
            }
        }

        if ($request->hasFile('image')) {
            try {
                $file = $request->file('image');
                
                // Check file size (10MB = 10485760 bytes)
                if ($file->getSize() > 10485760) {
                    return back()->withErrors(['image' => 'Image file is too large. Maximum size allowed is 10MB.']);
                }
                
                // Check file type
                $allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/gif'];
                if (!in_array($file->getMimeType(), $allowedTypes)) {
                    return back()->withErrors(['image' => 'Invalid file type. Only JPEG, PNG, JPG, and GIF images are allowed.']);
                }
                
                // Check if file is corrupted
                if (!$file->isValid()) {
                    return back()->withErrors(['image' => 'The uploaded file is corrupted or invalid. Please try uploading a different image.']);
                }
                
                $validated['image'] = $file->store('products', 'public');
                
                // Verify the file was actually stored
                if (!$validated['image']) {
                    return back()->withErrors(['image' => 'Failed to save image to server. Please check server permissions and try again.']);
                }
                
            } catch (\Illuminate\Http\Exceptions\PostTooLargeException $e) {
                return back()->withErrors(['image' => 'The image file is too large. Please reduce the file size and try again.']);
            } catch (\Exception $e) {
                
                return back()->withErrors(['image' => 'Image upload failed: ' . $e->getMessage() . '. Please try again with a different image.']);
            }
        } else {
            return back()->withErrors(['image' => 'Please select an image file to upload.']);
        }

        // Ensure tags are stored as JSON array
        if (isset($validated['tags']) && is_array($validated['tags'])) {
            $validated['tags'] = array_filter($validated['tags']); // Remove empty tags
        } else {
            $validated['tags'] = [];
        }

        $validated['seller_id'] = Auth::id();
        // Remove whatsapp_link as we'll use seller's profile WhatsApp number
        $validated['whatsapp_link'] = null;

        try {
            $product = Product::create($validated);

            // Load relationships for notifications
            $product->load(['seller.profile.category', 'seller.profile.subcategory', 'category', 'subcategory']);

            // Send notification to the seller (product creator)
            $product->seller->notify(new \App\Notifications\ProductCreated($product));

            // Send notification to all admins
            $admins = \App\Models\User::role('admin')->get();
            \Illuminate\Support\Facades\Notification::send($admins, new \App\Notifications\ProductCreated($product));

            return redirect()->route('products.seller.index')->with('success', 'Product created successfully!');
        } catch (\Exception $e) {
            return back()->withErrors(['general' => 'Failed to create product. Please try again. ' . $e->getMessage()]);
        }
    }

    public function edit(Product $product)
    {
        $this->authorize('update', $product);

        $user = Auth::user();

        // Get categories for the form
        $categories = Category::where('is_active', true)->get(['id', 'name']);
        
        // Get all subcategories
        $subcategories = \App\Models\Subcategory::where('is_active', true)->get(['id', 'name', 'category_id']);

        $sellerProfile = null;

        if ($user->hasRole('seller')) {
            $profile = $user->profile()->with(['category', 'subcategory'])->first();
            
            if (!$profile) {
                return redirect()->route('seller.profile.create')
                    ->with('error', 'Please complete your seller profile first.');
            }
            
            $sellerProfile = $profile;
            
            // If seller has a profile, filter subcategories by their category
            if ($profile->category_id) {
                $subcategories = $subcategories->where('category_id', $profile->category_id);
            }
        }

        // Load product relationships
        $product->load(['category', 'subcategory']);

        return Inertia::render('Products/Edit', [
            'product' => $product,
            'categories' => $categories,
            'subcategories' => $subcategories->values(), // Reset array keys
            'sellerProfile' => $sellerProfile,
        ]);
    }

    public function update(Request $request, Product $product)
    {
        $this->authorize('update', $product);
        
        // Check if product has an image (either existing or being uploaded)
        if (!$product->image && !$request->hasFile('image')) {
            return back()->withErrors(['image' => 'Product must have an image. Please upload an image to continue.']);
        }
        
        // Check if seller is verified
        if (Auth::user()->hasRole('seller')) {
            $profile = Auth::user()->profile()->with(['category', 'subcategory'])->first();
            
            // Check if profile exists and is approved
            if (!$profile || !$profile->is_approved) {
                return back()->withErrors(['verification' => 'Your seller account needs to be approved before you can update products. Please wait for admin approval.']);
            }
            
            // Use seller profile's category and subcategory
            $profileCategoryId = $profile->category_id;
            $profileSubcategoryId = $profile->subcategory_id;
        }

        // Determine subcategory validation rule based on seller profile
        $subcategoryRule = 'required|exists:subcategories,id';
        if (Auth::user()->hasRole('seller') && isset($profile) && !$profile->subcategory_id) {
            $subcategoryRule = 'nullable|exists:subcategories,id';
        }

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'price' => 'required|numeric|min:0',
            'category_id' => Auth::user()->hasRole('seller') ? 'sometimes|exists:categories,id' : 'required|exists:categories,id',
            'subcategory_id' => $subcategoryRule,
            'tags' => 'nullable|array',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:10240', // 10MB limit for updates
            'is_active' => 'sometimes|boolean',
        ]);

        // For sellers, use their profile category and subcategory
        if (Auth::user()->hasRole('seller')) {
            $validated['category_id'] = $profileCategoryId ?? $validated['category_id'] ?? null;
            $validated['subcategory_id'] = $profileSubcategoryId ?? $validated['subcategory_id'] ?? null;
            
            // Ensure category is set
            if (empty($validated['category_id'])) {
                return back()->withErrors(['category_id' => 'A category is required. Please update your seller profile with a category.']);
            }
        }

        // Validate subcategory belongs to selected category if provided
        if (!empty($validated['subcategory_id'])) {
            $subcategory = \App\Models\Subcategory::find($validated['subcategory_id']);
            if ($subcategory && $subcategory->category_id != $validated['category_id']) {
                return back()->withErrors(['subcategory_id' => 'Selected subcategory does not belong to the selected category.']);
            }
        }

        // Handle image update
        if ($request->hasFile('image')) {
            try {
                $file = $request->file('image');
                
                // Check file size (10MB = 10485760 bytes)
                if ($file->getSize() > 10485760) {
                    return back()->withErrors(['image' => 'Image file is too large. Maximum size allowed is 10MB.']);
                }
                
                // Check file type
                $allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/gif'];
                if (!in_array($file->getMimeType(), $allowedTypes)) {
                    return back()->withErrors(['image' => 'Invalid file type. Only JPEG, PNG, JPG, and GIF images are allowed.']);
                }
                
                // Check if file is corrupted
                if (!$file->isValid()) {
                    return back()->withErrors(['image' => 'The uploaded file is corrupted or invalid. Please try uploading a different image.']);
                }
                
                // Delete old image if exists
                if ($product->image) {
                    Storage::disk('public')->delete($product->image);
                }
                
                $validated['image'] = $file->store('products', 'public');
                
                // Verify the file was actually stored
                if (!$validated['image']) {
                    return back()->withErrors(['image' => 'Failed to save image to server. Please check server permissions and try again.']);
                }
                
            } catch (\Illuminate\Http\Exceptions\PostTooLargeException $e) {
                return back()->withErrors(['image' => 'The image file is too large. Please reduce the file size and try again.']);
            } catch (\Exception $e) {
                \Log::error('Image upload failed: ' . $e->getMessage());
                return back()->withErrors(['image' => 'Image upload failed: ' . $e->getMessage() . '. Please try again with a different image.']);
            }
        }

        // Ensure tags are stored as JSON array
        if (isset($validated['tags']) && is_array($validated['tags'])) {
            $validated['tags'] = array_filter($validated['tags']); // Remove empty tags
        } else {
            $validated['tags'] = [];
        }

        // Remove whatsapp_link as we'll use seller's profile WhatsApp number
        $validated['whatsapp_link'] = null;

        try {
            $product->update($validated);
            return redirect()->route('products.seller.index')->with('success', 'Product updated successfully!');
        } catch (\Exception $e) {
            return back()->withErrors(['general' => 'Failed to update product. Please try again. ' . $e->getMessage()]);
        }
    }

    public function destroy(Product $product)
    {
        $this->authorize('delete', $product);

        if ($product->image) {
            Storage::disk('public')->delete($product->image);
        }

        $product->delete();

        return redirect()->back()->with('success', 'Product deleted successfully!');
    }

    public function getSubcategoriesByCategory(Category $category)
    {
        $subcategories = $category->subcategories()
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name']);

        return response()->json($subcategories);
    }
}