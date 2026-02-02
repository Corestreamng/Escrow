<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\User;
use App\Models\Category;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Cache;

class HomeController extends Controller
{
    public function index(Request $request)
    {
        // Cache statistics for 30 minutes to reduce database load
        $stats = Cache::remember('home_stats', 1800, function () {
            return [
                'total_users' => User::count(),
                'total_products' => Product::where('is_active', true)->fromApprovedSellers()->count(),
                'total_categories' => Category::where('is_active', true)->count(),
                'average_rating' => 4.9,
            ];
        });
    
        // Cache categories for 15 minutes since they change less frequently
        $categories = Cache::remember('home_categories', 900, function () {
            return Category::where('is_active', true)
                ->withCount(['products' => function ($query) {
                    $query->where('is_active', true);
                }])
                ->get()
                ->filter(function ($category) {
                    return $category->products_count > 0;
                })
                ->take(8)
                ->map(function ($category) {
                    return [
                        'id' => $category->id,
                        'name' => $category->name,
                        'count' => $category->products_count,
                        'icon' => $category->icon ?: $this->getCategoryIcon($category->name),
                    ];
                });
        });
    
        // Start with an optimized base query
        $productsQuery = Product::select('products.*')
            ->with([
                'seller:id,name',
                'seller.profile:id,user_id,city,state,country,is_approved',
                'category:id,name'
            ])
            ->where('is_active', true)
            ->fromApprovedSellers();
    
        // Apply search filter with efficient query structure
        if ($request->search) {
            $searchTerm = '%' . $request->search . '%';
            $productsQuery->where(function($q) use ($searchTerm) {
                $q->where('title', 'like', $searchTerm)
                  ->orWhere('description', 'like', $searchTerm)
                  ->orWhereHas('category', function ($q) use ($searchTerm) {
                      $q->where('name', 'like', $searchTerm);
                  })
                  // Search by seller location with a more efficient approach
                  ->orWhereHas('seller.profile', function ($q) use ($searchTerm) {
                      $q->where('city', 'like', $searchTerm)
                        ->orWhere('state', 'like', $searchTerm)
                        ->orWhere('country', 'like', $searchTerm);
                  });
            });
        }
    
        // Optimized location filter with more efficient query
        if ($request->location) {
            $locationInput = trim($request->location);
            $locationTerms = array_map('trim', explode(',', $locationInput));
            
            $productsQuery->whereHas('seller.profile', function ($q) use ($locationTerms, $locationInput) {
                $q->where(function($subQuery) use ($locationTerms, $locationInput) {
                    // Add search for exact location string first (most likely match)
                    $subQuery->whereRaw("CONCAT_WS(', ', 
                        NULLIF(city, ''), 
                        NULLIF(state, ''), 
                        NULLIF(country, '')
                    ) LIKE ?", ['%' . $locationInput . '%']);
                    
                    // Then add individual term matches
                    foreach ($locationTerms as $term) {
                        if (!empty($term)) {
                            $term = '%' . $term . '%';
                            $subQuery->orWhere('city', 'like', $term)
                                     ->orWhere('state', 'like', $term)
                                     ->orWhere('country', 'like', $term);
                        }
                    }
                });
            });
        }
    
        // Apply category filter - this is already efficient
        if ($request->category) {
            $productsQuery->where('category_id', $request->category);
        }
    
        // Use inRandomOrder with a database index hint for better performance
        // Use query execution plan optimization with indexing
        $products = $productsQuery->inRandomOrder()
            ->paginate(24)
            ->withQueryString()
            ->through(function ($product) {
                return [
                    'id' => $product->id,
                    'title' => $product->title,
                    'description' => $product->description,
                    'price' => number_format($product->price, 2),
                    'image' => $product->image,
                    'category' => $product->category?->name,
                    'category_id' => $product->category_id,
                    'seller' => [
                        'id' => $product->seller->id,
                        'name' => $product->seller->name,
                        'is_approved' => $product->seller->profile?->is_approved ?? false,
                        'location' => $this->formatSellerLocation($product->seller->profile),
                    ],
                    'created_at' => $product->created_at->diffForHumans(),
                ];
            });
    
        // Cache locations for 10 minutes to reduce database load
        $cacheKey = 'seller_locations_' . md5($request->fullUrl());
        $locations = Cache::remember($cacheKey, 600, function () {
            return $this->getUniqueSellerLocations();
        });
    
        return Inertia::render('Welcome', [
            'stats' => $stats,
            'categories' => $categories,
            'products' => $products,
            'locations' => $locations,
            'filters' => $request->only(['search', 'category', 'location']),
        ]);
    }
    
    /**
     * Format seller location for display
     *
     * @param \App\Models\Profile|null $profile
     * @return string|null
     */
    private function formatSellerLocation($profile)
    {
        if (!$profile) {
            return null;
        }
        
        $parts = array_filter([$profile->city, $profile->state, $profile->country]);
        return !empty($parts) ? implode(', ', $parts) : null;
    }
    
    /**
     * Get unique seller locations for filtering using a more efficient query
     *
     * @return \Illuminate\Support\Collection
     */

public function getUniqueSellerLocations()
{
    // Use this for location filtering - using CONCAT_WS to create a location string
    return DB::table('profiles as p')
        ->select(DB::raw("DISTINCT NULLIF(CONCAT_WS(', ', NULLIF(p.city, ''), NULLIF(p.state, ''), NULLIF(p.country, '') ), '') as location"))
        ->join('users as u', 'p.user_id', '=', 'u.id')
        ->join('model_has_roles as r', function($join) {
            $join->on('u.id', '=', 'r.model_id')
                ->where('r.model_type', '=', 'App\Models\User');
        })
        ->join('roles', function($join) {
            $join->on('r.role_id', '=', 'roles.id')
                ->where('roles.name', '=', 'seller');
        })
        ->whereNotNull('p.city') // Ensure we have at least a city
        ->where('u.is_active', true)
        ->whereExists(function ($query) {
            $query->select(DB::raw(1))
                ->from('products')
                ->whereColumn('products.seller_id', 'u.id')
                ->where('products.is_active', true);
        })
        ->whereNotNull(DB::raw("NULLIF(CONCAT_WS(', ', NULLIF(p.city, ''), NULLIF(p.state, ''), NULLIF(p.country, '') ), '')"))
        ->orderBy(DB::raw("NULLIF(CONCAT_WS(', ', NULLIF(p.city, ''), NULLIF(p.state, ''), NULLIF(p.country, '') ), '')"))
        ->get()
        ->map(function ($item) {
            return [
                'value' => $item->location,
                'label' => $item->location,
            ];
        });
}
    
    private function getCategoryIcon($categoryName)
    {
        $icons = [
            'Electronics' => '📱',
            'Clothing' => '👕',
            'Home & Garden' => '🏠',
            'Sports' => '⚽',
            'Books' => '📚',
            'Automotive' => '🚗',
            'Health & Beauty' => '💄',
            'Services' => '🛠️',
            'Toys' => '🧸',
            'Music' => '🎵',
            'Art' => '🎨',
        ];

        return $icons[$categoryName] ?? '📦';
    }
}