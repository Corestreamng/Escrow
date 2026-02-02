<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Product;
use App\Models\Sale;
use App\Models\SellerRating;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Spatie\Permission\Models\Role;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class AdminController extends Controller
{
    public function dashboard()
    {
        $stats = [
            'total_users' => User::count(),
            'active_users' => User::where('is_active', true)->count(),
            'total_sellers' => User::role('seller')->count(),
            'total_products' => Product::count(),
            'active_products' => Product::where('is_active', true)->count(),
            'pending_products' => Product::where('is_active', false)->count(),
        ];

        $recentUsers = User::with('roles')->latest()->take(5)->get();
        $recentProducts = Product::with('seller')->latest()->take(5)->get();

        return Inertia::render('Admin/Dashboard', [
            'stats' => $stats,
            'recentUsers' => $recentUsers,
            'recentProducts' => $recentProducts,
        ]);
    }

    public function users(Request $request)
    {
        $query = User::with('roles');

        // Search functionality
        if ($request->search) {
            $query->where(function($q) use ($request) {
                $q->where('name', 'like', '%' . $request->search . '%')
                  ->orWhere('email', 'like', '%' . $request->search . '%');
            });
        }

        // Filter by role
        if ($request->role) {
            $query->role($request->role);
        }

        // Filter by status
        if ($request->status !== null) {
            $query->where('is_active', $request->status);
        }

        $users = $query->orderBy('created_at', 'desc')->paginate(15);
        $roles = Role::all();

        return Inertia::render('Admin/Users/Index', [
            'users' => $users,
            'roles' => $roles,
            'filters' => $request->only(['search', 'role', 'status']),
        ]);
    }

    public function createUser()
    {
        $roles = Role::all();

        return Inertia::render('Admin/Users/Create', [
            'roles' => $roles,
        ]);
    }

    public function storeUser(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8',
            'role' => 'required|exists:roles,name',
            'is_active' => 'boolean',
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => bcrypt($validated['password']),
            'email_verified_at' => now(),
            'is_active' => $validated['is_active'] ?? true,
            'phone' => rand(10000000000, 99999999999),
        ]);

        $user->assignRole($validated['role']);

        return redirect()->route('admin.users')->with('success', 'User created successfully');
    }

    public function editUser(User $user)
    {
        $roles = Role::all();
        $user->load('roles');

        return Inertia::render('Admin/Users/Edit', [
            'user' => $user,
            'roles' => $roles,
        ]);
    }

    public function updateUser(Request $request, User $user)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users,email,' . $user->id,
            'password' => 'nullable|string|min:8',
            'role' => 'required|exists:roles,name',
            'is_active' => 'boolean',
        ]);

        $updateData = [
            'name' => $validated['name'],
            'email' => $validated['email'],
            'is_active' => $validated['is_active'] ?? true,
        ];

        // Only update password if provided
        if (!empty($validated['password'])) {
            $updateData['password'] = bcrypt($validated['password']);
        }

        $user->update($updateData);

        // Update role - Spatie handles this differently
        $user->syncRoles([$validated['role']]);

        return redirect()->route('admin.users')->with('success', 'User updated successfully');
    }

    // public function destroyUser(User $user)
    // {
    //     // Don't allow deleting admin users
    //     if ($user->hasRole('admin')) {
    //         return back()->with('error', 'Cannot delete admin users');
    //     }

    //     $user->delete();

    //     return back()->with('success', 'User deleted successfully');
    // }

    public function destroyUser(User $user)
    {
        // Don't allow deleting admin users
        if ($user->hasRole('admin')) {
            return back()->with('error', 'Cannot delete admin users');
        }
    
        try {
            // Begin a transaction to ensure data integrity
            DB::beginTransaction();
    
            // Check if user has associated products
            if ($user->products()->count() > 0) {
            // Get all product IDs
            $productIds = $user->products->pluck('id')->toArray();
            
            // Delete product analytics
            DB::table('product_analytics')->whereIn('product_id', $productIds)->delete();
            
            // Delete product images from storage
            foreach ($user->products as $product) {
                if ($product->image) {
                    Storage::disk('public')->delete($product->image);
                }
            }
            
            // Delete products
            $user->products()->delete();
        }
    
            // Check for other common relationships and clear them if needed
            // For example: remove user roles, delete profile, remove permissions, etc.
            $user->roles()->detach();
    
            // If user has ratings, delete them
            if (method_exists($user, 'ratings')) {
                $user->ratings()->delete();
            }
            
            // If user has a profile, delete it
            if ($user->profile) {
                $user->profile->delete();
            }
            
            // If user has notifications, delete them
            $user->notifications()->delete();
            
            
            
            // Now delete the user
            $user->delete();
            
            DB::commit();
            return back()->with('success', 'User deleted successfully');
        } 
        catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Could not delete user: ' . $e->getMessage());
        }
    }

    public function toggleUserStatus(User $user)
    {
        $user->update(['is_active' => !$user->is_active]);

        return back()->with('success', 'User status updated successfully');
    }

    public function products(Request $request)
    {
        $query = Product::with(['seller', 'category']);

        // Search functionality
        if ($request->search) {
            $query->where(function($q) use ($request) {
                $q->where('title', 'like', '%' . $request->search . '%')
                    ->orWhere('description', 'like', '%' . $request->search . '%');
            });
        }

        // Filter by category
        if ($request->category) {
            $query->where('category_id', $request->category);
        }

        // Filter by status
        if ($request->status !== null) {
            $query->where('is_active', $request->status);
        }

        // Filter by seller
        if ($request->seller) {
            $query->where('seller_id', $request->seller);
        }

        // Randomize results to promote fair exposure for new sellers
        // Only randomize if no specific order is requested
        if (!$request->has('sort')) {
            $query->inRandomOrder();
        } else {
            $query->orderBy('created_at', 'desc');
        }

        $products = $query->paginate(15);
        $categories = Category::where('is_active', true)->get(['id', 'name']);
        $sellers = User::role('seller')->get(['id', 'name']);

        return Inertia::render('Admin/Products/Index', [
            'products' => $products,
            'categories' => $categories,
            'sellers' => $sellers,
            'filters' => $request->only(['search', 'category', 'status', 'seller']),
        ]);
    }

    public function createProduct()
    {
        $categories = Category::where('is_active', true)->get(['id', 'name']);
        $subcategories = \App\Models\Subcategory::where('is_active', true)->with('category')->get(['id', 'name', 'category_id']);
        $sellers = User::role('seller')->with(['profile' => function($query) {
            $query->select('user_id', 'business_name', 'category_id', 'subcategory_id', 'is_approved')
                  ->with(['category:id,name', 'subcategory:id,name']);
        }])->get(['id', 'name']);

        return Inertia::render('Admin/Products/Create', [
            'categories' => $categories,
            'subcategories' => $subcategories,
            'sellers' => $sellers
        ]);
    }

    public function storeProduct(Request $request)
    {
        // Get selected seller's profile to determine validation rules
        $seller = User::find($request->seller_id);
        $sellerProfile = $seller ? $seller->profile : null;

        // Determine if subcategory is required
        $subcategoryRule = 'required|exists:subcategories,id';
        if ($sellerProfile && !$sellerProfile->subcategory_id) {
            // If seller doesn't have subcategory in profile, make it optional but validate if provided
            $subcategoryRule = 'nullable|exists:subcategories,id';
        }

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'price' => 'required|numeric|min:0',
            'seller_id' => 'required|exists:users,id',
            'category_id' => 'required|exists:categories,id',
            'subcategory_id' => $subcategoryRule,
            'tags' => 'nullable|array',
            'image' => 'required|image|mimes:jpeg,png,jpg,gif|max:10240', // 10MB instead of 2MB
            'is_active' => 'boolean',
        ]);

        // Check if the selected seller already has 3 products (if they are a seller role)
        if ($seller && $seller->hasRole('seller')) {
            $currentProductCount = Product::where('seller_id', $validated['seller_id'])->count();
            if ($currentProductCount >= 3) {
                return back()->withErrors(['seller_id' => 'This seller has already reached the maximum limit of 3 products.']);
            }

            // Override with seller's profile values if they exist
            if ($sellerProfile) {
                if ($sellerProfile->category_id) {
                    $validated['category_id'] = $sellerProfile->category_id;
                }
                if ($sellerProfile->subcategory_id) {
                    $validated['subcategory_id'] = $sellerProfile->subcategory_id;
                }
            }
        }

        // Validate that subcategory belongs to the selected category
        if ($validated['subcategory_id']) {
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
                \Log::error('Admin image upload failed: ' . $e->getMessage());
                return back()->withErrors(['image' => 'Image upload failed: ' . $e->getMessage() . '. Please try again with a different image.']);
            }
        } else {
            return back()->withErrors(['image' => 'Please select an image file to upload.']);
        }

        // Remove whatsapp_link as we use seller's profile WhatsApp number
        $validated['whatsapp_link'] = null;

        try {
            $product = Product::create($validated);

            // Load relationships for notifications
            $product->load(['seller', 'category', 'subcategory']);

            // Send notification to the seller
            $product->seller->notify(new \App\Notifications\ProductCreated($product));

            // Send notification to all admins
            $admins = \App\Models\User::role('admin')->get();
            \Illuminate\Support\Facades\Notification::send($admins, new \App\Notifications\ProductCreated($product));

            return redirect()->route('admin.products')->with('success', 'Product created successfully!');
        } catch (\Exception $e) {
            return back()->withErrors(['general' => 'Failed to create product. Please try again.']);
        }
    }

    public function showProduct(Product $product)
    {
        // Load product with relationships
        $product->load([
            'seller',
            'category',
            'analytics',
        ]);

        // Add seller ratings information
        if ($product->seller) {
            $seller = $product->seller;

            // Get the average rating for the seller
            $averageRating = SellerRating::where('seller_id', $seller->id)
                ->avg('rating');

            // Get total number of ratings
            $totalRatings = SellerRating::where('seller_id', $seller->id)
                ->count();

            // Get completed sales count
            $completedSales = Sale::where('seller_id', $seller->id)
                ->where('status', 'completed')
                ->count();

            // Get recent ratings with buyer information
            $recentRatings = SellerRating::where('seller_id', $seller->id)
                ->with('buyer')
                ->latest()
                ->take(5)
                ->get();

            $product->seller->average_rating = $averageRating;
            $product->seller->total_ratings = $totalRatings;
            $product->seller->completed_sales_count = $completedSales;
            $product->seller->recent_ratings = $recentRatings;
        }

        $product->seller->whatsapp_link = $product->seller->profile->whatsapp_number ? $product->seller->profile->whatsapp_number : null;
        $seller_whatsapp = $product->seller->whatsapp_link ? 'https://wa.me/' . $product->seller->whatsapp_link : null;

        return Inertia::render('Admin/Products/View', [
            'product' => $product,
            'seller_whatsapp' => $seller_whatsapp,
        ]);
    }

    public function editProduct(Product $product)
    {
        $product->load(['seller', 'category']);
        $categories = Category::where('is_active', true)->get(['id', 'name']);
        $subcategories = \App\Models\Subcategory::where('is_active', true)->with('category')->get(['id', 'name', 'category_id']);
        $sellers = User::role('seller')->with(['profile' => function($query) {
            $query->select('user_id', 'business_name', 'category_id', 'subcategory_id', 'is_approved')
                  ->with(['category:id,name', 'subcategory:id,name']);
        }])->get(['id', 'name']);

        return Inertia::render('Admin/Products/Edit', [
            'product' => $product,
            'categories' => $categories,
            'subcategories' => $subcategories,
            'sellers' => $sellers,
        ]);
    }

    public function updateProduct(Request $request, Product $product)
    {
        // Check if product has an image (admin can't upload images, so product must already have one)
        if (!$product->image) {
            return back()->withErrors(['image' => 'This product has no image. Please contact the seller to add an image before updating.']);
        }

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'price' => 'required|numeric|min:0',
            'seller_id' => 'required|exists:users,id',
            'is_active' => 'boolean',
            'tags' => 'nullable|array',
        ]);

        // Check if changing seller would exceed their product limit
        if ($validated['seller_id'] != $product->seller_id) {
            $newSeller = User::find($validated['seller_id']);
            if ($newSeller && $newSeller->hasRole('seller')) {
                $currentProductCount = Product::where('seller_id', $validated['seller_id'])
                    ->where('id', '!=', $product->id)
                    ->count();
                if ($currentProductCount >= 3) {
                    return back()->withErrors(['seller_id' => 'The selected seller has already reached the maximum limit of 3 products.']);
                }
            }
        }

        // Do not allow category/subcategory changes from admin panel
        // These are locked to the seller's profile or original product values

        // Ensure tags are stored as JSON array
        if (isset($validated['tags']) && is_array($validated['tags'])) {
            $validated['tags'] = array_filter($validated['tags']); // Remove empty tags
        } else {
            $validated['tags'] = [];
        }

        // Remove whatsapp_link as we use seller's profile WhatsApp number
        $validated['whatsapp_link'] = null;

        try {
            $product->update($validated);
            return redirect()->route('admin.products')->with('success', 'Product updated successfully');
        } catch (\Exception $e) {
            return back()->withErrors(['general' => 'Failed to update product. Please try again.']);
        }
    }

    public function destroyProduct(Product $product)
    {
        if ($product->image) {
            \Storage::disk('public')->delete($product->image);
        }

        $product->delete();

        return back()->with('success', 'Product deleted successfully');
    }

    public function toggleProductStatus(Product $product)
    {
        $product->update(['is_active' => !$product->is_active]);

        return back()->with('success', 'Product status updated successfully');
    }

    // Category management methods
    public function categories(Request $request)
    {
        $query = Category::query();

        if ($request->search) {
            $query->where(function($q) use ($request) {
                $q->where('name', 'like', '%' . $request->search . '%')
                    ->orWhere('description', 'like', '%' . $request->search . '%');
            });
        }

        if ($request->status !== null) {
            $query->where('is_active', $request->status);
        }

        $categories = $query->withCount('products')->orderBy('created_at', 'desc')->paginate(15);

        return Inertia::render('Admin/Categories/Index', [
            'categories' => $categories,
            'filters' => $request->only(['search', 'status']),
        ]);
    }

    public function createCategory()
    {
        return Inertia::render('Admin/Categories/Create');
    }

    public function storeCategory(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:categories',
            'description' => 'nullable|string|max:500',
            'icon' => 'nullable|string|max:100',
            'is_active' => 'boolean',
        ]);

        Category::create($validated);

        return redirect()->route('admin.categories')->with('success', 'Category created successfully!');
    }

    public function editCategory(Category $category)
    {
        return Inertia::render('Admin/Categories/Edit', [
            'category' => $category,
        ]);
    }

    public function updateCategory(Request $request, Category $category)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:categories,name,' . $category->id,
            'description' => 'nullable|string|max:500',
            'icon' => 'nullable|string|max:100',
            'is_active' => 'boolean',
        ]);

        $category->update($validated);

        return redirect()->route('admin.categories')->with('success', 'Category updated successfully');
    }

    public function destroyCategory(Category $category)
    {
        // Check if category has products
        if ($category->products()->count() > 0) {
            return back()->with('error', 'Cannot delete category with existing products');
        }

        $category->delete();

        return back()->with('success', 'Category deleted successfully');
    }

    public function toggleCategoryStatus(Category $category)
    {
        $category->update(['is_active' => !$category->is_active]);

        return back()->with('success', 'Category status updated successfully');
    }

    /**
     * Display product analytics dashboard
     */
public function analytics(Request $request)
{
    // Get filter parameters
    $timeRange = $request->get('range', '30'); // Default to 30 days
    $category = $request->get('category');
    $seller = $request->get('seller');

    // Base query for analytics
    $analyticsQuery = \DB::table('product_analytics')
        ->join('products', 'product_analytics.product_id', '=', 'products.id')
        ->join('users', 'products.seller_id', '=', 'users.id')
        ->leftJoin('categories', 'products.category_id', '=', 'categories.id');

    // Apply time range filter
    if ($timeRange !== 'all') {
        $analyticsQuery->where('product_analytics.updated_at', '>=', now()->subDays($timeRange));
    }

    // Apply category filter
    if ($category) {
        $analyticsQuery->where('products.category_id', $category);
    }

    // Apply seller filter
    if ($seller) {
        $analyticsQuery->where('products.seller_id', $seller);
    }

    // Get overview stats
    $overviewStats = [
        'total_views' => (clone $analyticsQuery)->sum('product_analytics.views_count'),
        'total_buy_clicks' => (clone $analyticsQuery)->sum('product_analytics.buy_clicks_count'),
        'total_whatsapp_clicks' => (clone $analyticsQuery)->sum('product_analytics.whatsapp_clicks_count'),
        'products_with_views' => (clone $analyticsQuery)->where('product_analytics.views_count', '>', 0)->count(),
    ];

    // Calculate conversion rates
    $overviewStats['view_to_interest_rate'] = $overviewStats['total_views'] > 0
        ? round(($overviewStats['total_buy_clicks'] / $overviewStats['total_views']) * 100, 2)
        : 0;

    $overviewStats['interest_to_contact_rate'] = $overviewStats['total_buy_clicks'] > 0
        ? round(($overviewStats['total_whatsapp_clicks'] / $overviewStats['total_buy_clicks']) * 100, 2)
        : 0;

    // All products with analytics data, paginated
    $allProducts = (clone $analyticsQuery)
        ->select([
            'products.id',
            'products.title',
            'products.price',
            'users.name as seller_name',
            'categories.name as category_name',
            'product_analytics.views_count',
            'product_analytics.buy_clicks_count',
            'product_analytics.whatsapp_clicks_count',
            \DB::raw('(product_analytics.buy_clicks_count + product_analytics.whatsapp_clicks_count) as total_clicks')
        ])
        ->orderBy('product_analytics.views_count', 'desc')
        ->paginate(50);

    // Top performing products (limited to 10 for dashboard widgets)
    $topProducts = (clone $analyticsQuery)
        ->select([
            'products.id',
            'products.title',
            'products.price',
            'users.name as seller_name',
            'categories.name as category_name',
            'product_analytics.views_count',
            'product_analytics.buy_clicks_count',
            'product_analytics.whatsapp_clicks_count'
        ])
        ->orderBy('product_analytics.views_count', 'desc')
        ->limit(10)
        ->get();

    // Category performance
    $categoryStats = \DB::table('categories')
        ->leftJoin('products', 'categories.id', '=', 'products.category_id')
        ->leftJoin('product_analytics', 'products.id', '=', 'product_analytics.product_id')
        ->select([
            'categories.id',
            'categories.name',
            \DB::raw('COUNT(DISTINCT products.id) as product_count'),
            \DB::raw('COALESCE(SUM(product_analytics.views_count), 0) as total_views'),
            \DB::raw('COALESCE(SUM(product_analytics.buy_clicks_count), 0) as total_buy_clicks'),
            \DB::raw('COALESCE(SUM(product_analytics.whatsapp_clicks_count), 0) as total_whatsapp_clicks')
        ])
        ->where('categories.is_active', true)
        ->groupBy('categories.id', 'categories.name')
        ->orderBy('total_views', 'desc')
        ->get();

    // Seller performance
    $sellerStats = User::role('seller')
        ->leftJoin('products', 'users.id', '=', 'products.seller_id')
        ->leftJoin('product_analytics', 'products.id', '=', 'product_analytics.product_id')
        ->select([
            'users.id',
            'users.name',
            \DB::raw('COUNT(DISTINCT products.id) as product_count'),
            \DB::raw('COALESCE(SUM(product_analytics.views_count), 0) as total_views'),
            \DB::raw('COALESCE(SUM(product_analytics.buy_clicks_count), 0) as total_buy_clicks'),
            \DB::raw('COALESCE(SUM(product_analytics.whatsapp_clicks_count), 0) as total_whatsapp_clicks')
        ])
        ->groupBy('users.id', 'users.name')
        ->orderBy('total_views', 'desc')
        ->limit(10)
        ->get();

    // Get categories and sellers for filters
    $categories = Category::where('is_active', true)->get(['id', 'name']);
    $sellers = User::role('seller')->get(['id', 'name']);

    return Inertia::render('Admin/Analytics/Index', [
        'overviewStats' => $overviewStats,
        'allProducts' => $allProducts,
        'topProducts' => $topProducts,
        'categoryStats' => $categoryStats,
        'sellerStats' => $sellerStats,
        'categories' => $categories,
        'sellers' => $sellers,
        'filters' => $request->only(['range', 'category', 'seller']),
    ]);
}
    /**
     * Display sellers management page
     */
 public function sellers(Request $request)
    {
        $query = User::role('seller')->with([
            'profile' => function($query) {
                $query->with(['category:id,name', 'subcategory:id,name']);
            },
            'products' => function($q) {
                $q->withCount('sales');
            }
        ]);

        // Search functionality
        if ($request->search) {
            $query->where(function($q) use ($request) {
                $q->where('name', 'like', '%' . $request->search . '%')
                  ->orWhere('email', 'like', '%' . $request->search . '%')
                  ->orWhereHas('profile', function($q) use ($request) {
                      $q->where('business_name', 'like', '%' . $request->search . '%');
                  });
            });
        }

        // Filter by account status
        if ($request->status !== null) {
            $query->where('is_active', $request->status);
        }

        // Filter by approval status
        if ($request->has('approval_status') && $request->approval_status !== '') {
            $query->whereHas('profile', function($q) use ($request) {
                $q->where('is_approved', (bool)$request->approval_status);
            });
        }

        $sellers = $query->withCount(['products', 'sales' => function($q) {
            $q->where('status', 'completed');
        }])->orderBy('created_at', 'desc')->paginate(15);

        // Add seller ratings and revenue
        $sellers->getCollection()->transform(function ($seller) {
            // Get seller rating info
            $averageRating = SellerRating::where('seller_id', $seller->id)->avg('rating');
            $totalRatings = SellerRating::where('seller_id', $seller->id)->count();

            // Get seller revenue from completed sales
            $totalRevenue = Sale::where('seller_id', $seller->id)
                ->where('status', 'completed')
                ->sum('total_amount');

            $seller->average_rating = $averageRating;
            $seller->total_ratings = $totalRatings;
            $seller->total_revenue = $totalRevenue;

            return $seller;
        });

        return Inertia::render('Admin/Sellers/Index', [
            'sellers' => $sellers,
            'filters' => $request->only(['search', 'status', 'approval_status']),
        ]);
    }

    /**
     * Show seller details
     */
    public function showSeller(User $seller)
    {
        // Ensure user is a seller
        if (!$seller->hasRole('seller')) {
            abort(404);
        }

        $seller->load([
            'products' => function($q) {
                $q->with('category')->withCount('sales');
            },
            'profile' => function($query) {
                $query->with(['category:id,name', 'subcategory:id,name']);
            }
        ]);

        // Get seller ratings
        $averageRating = SellerRating::where('seller_id', $seller->id)->avg('rating');
        $totalRatings = SellerRating::where('seller_id', $seller->id)->count();
        $recentRatings = SellerRating::where('seller_id', $seller->id)
            ->with('buyer')
            ->latest()
            ->take(5)
            ->get();

        // Get sales summary
        $salesSummary = [
            'total_sales' => Sale::where('seller_id', $seller->id)->count(),
            'completed_sales' => Sale::where('seller_id', $seller->id)->where('status', 'completed')->count(),
            'pending_sales' => Sale::where('seller_id', $seller->id)->where('status', 'pending')->count(),
            'total_revenue' => Sale::where('seller_id', $seller->id)->where('status', 'completed')->sum('total_amount'),
        ];

        $seller->average_rating = $averageRating;
        $seller->total_ratings = $totalRatings;
        $seller->recent_ratings = $recentRatings;
        $seller->sales_summary = $salesSummary;

        return Inertia::render('Admin/Sellers/Show', [
            'seller' => $seller
        ]);
    }

    /**
     * Toggle seller status
     */
    public function toggleSellerStatus(User $seller)
    {
        if (!$seller->hasRole('seller')) {
            return back()->with('error', 'User is not a seller');
        }

        $seller->update(['is_active' => !$seller->is_active]);

        return back()->with('success', 'Seller status updated successfully');
    }

    /**
     * Display subcategories management page
     */
    public function subcategories(Request $request)
    {
        $query = \App\Models\Subcategory::with('category');

        if ($request->search) {
            $query->where(function($q) use ($request) {
                $q->where('name', 'like', '%' . $request->search . '%')
                    ->orWhere('description', 'like', '%' . $request->search . '%')
                    ->orWhereHas('category', function($q) use ($request) {
                        $q->where('name', 'like', '%' . $request->search . '%');
                    });
            });
        }

        if ($request->category) {
            $query->where('category_id', $request->category);
        }

        if ($request->status !== null) {
            $query->where('is_active', $request->status);
        }

        $subcategories = $query->withCount('products')->orderBy('created_at', 'desc')->paginate(15);
        $categories = Category::where('is_active', true)->get(['id', 'name']);

        return Inertia::render('Admin/Subcategories/Index', [
            'subcategories' => $subcategories,
            'categories' => $categories,
            'filters' => $request->only(['search', 'category', 'status']),
        ]);
    }

    public function createSubcategory()
    {
        $categories = Category::where('is_active', true)->get(['id', 'name']);

        return Inertia::render('Admin/Subcategories/Create', [
            'categories' => $categories,
        ]);
    }

    public function storeSubcategory(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string|max:500',
            'category_id' => 'required|exists:categories,id',
            'is_active' => 'boolean',
        ]);

        \App\Models\Subcategory::create($validated);

        return redirect()->route('admin.subcategories')->with('success', 'Subcategory created successfully!');
    }

    public function editSubcategory(\App\Models\Subcategory $subcategory)
    {
        $categories = Category::where('is_active', true)->get(['id', 'name']);

        return Inertia::render('Admin/Subcategories/Edit', [
            'subcategory' => $subcategory->load('category'),
            'categories' => $categories,
        ]);
    }

    public function updateSubcategory(Request $request, \App\Models\Subcategory $subcategory)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string|max:500',
            'category_id' => 'required|exists:categories,id',
            'is_active' => 'boolean',
        ]);

        $subcategory->update($validated);

        return redirect()->route('admin.subcategories')->with('success', 'Subcategory updated successfully');
    }

    public function destroySubcategory(\App\Models\Subcategory $subcategory)
    {
        // Check if subcategory has products
        if ($subcategory->products()->count() > 0) {
            return back()->with('error', 'Cannot delete subcategory with existing products');
        }

        $subcategory->delete();

        return back()->with('success', 'Subcategory deleted successfully');
    }

    public function toggleSubcategoryStatus(\App\Models\Subcategory $subcategory)
    {
        $subcategory->update(['is_active' => !$subcategory->is_active]);

        return back()->with('success', 'Subcategory status updated successfully');
    }

    /**
     * Get subcategories by category (API endpoint for dynamic loading)
     */
    public function getSubcategoriesByCategory(Category $category)
    {
        $subcategories = $category->subcategories()->where('is_active', true)->get(['id', 'name']);

        return response()->json($subcategories);
    }

    public function toggleSellerApproval(User $user)
    {
        if (!$user->hasRole('seller') || !$user->profile) {
            return back()->with('error', 'Invalid seller account.');
        }
    
        $profile = $user->profile;
        $profile->is_approved = !$profile->is_approved;
        $profile->save();
    
        // Notify the seller about their approval status change
        $user->notify(new \App\Notifications\SellerApprovalStatusChanged($profile->is_approved));
    
        $status = $profile->is_approved ? 'approved' : 'unapproved';
        return back()->with('success', "Seller {$status} successfully.");
    }



    public function sellerDatabase(Request $request)
    {
        $query = User::role('seller')
            ->with(['profile', 'products' => function($q) {
                $q->with('category')->select(['id', 'title', 'price', 'is_active', 'seller_id', 'category_id', 'created_at']);
            }])
            ->select(['id', 'name', 'email', 'created_at', 'is_active']);
    
        // Search functionality
        if ($request->search) {
            $query->where(function($q) use ($request) {
                $q->where('name', 'like', '%' . $request->search . '%')
                  ->orWhere('email', 'like', '%' . $request->search . '%')
                  ->orWhereHas('profile', function($q) use ($request) {
                      $q->where('business_name', 'like', '%' . $request->search . '%');
                  });
            });
        }
    
        // Filter by approval status
        if ($request->has('approval_status') && $request->approval_status !== '') {
            $query->whereHas('profile', function($q) use ($request) {
                $q->where('is_approved', (bool)$request->approval_status);
            });
        }
    
        $sellers = $query->paginate(15);
    
        return Inertia::render('Admin/SellerDatabase', [
            'sellers' => $sellers,
            'filters' => $request->only(['search', 'approval_status']),
        ]);
    }
}
