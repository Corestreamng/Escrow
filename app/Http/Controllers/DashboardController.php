<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        $user = Auth::user();

        if ($user->hasRole('admin')) {
            return $this->adminDashboard();
        } elseif ($user->hasRole('seller')) {
            return $this->sellerDashboard();
        } else {
            return $this->userDashboard($request);
        }
    }

    private function adminDashboard()
    {
        $stats = [
            'total_users' => User::count(),
            'total_sellers' => User::whereHas('roles', function($q) {
                $q->where('name', 'seller');
            })->count(),
            'total_products' => Product::count(),
            'active_products' => Product::where('is_active', true)->FromApprovedSellers()->count(),
        ];

        $recent_users = User::with('roles')->latest()->take(5)->get();
        $recent_products = Product::with('seller')->FromApprovedSellers()->latest()->take(5)->get();

        return Inertia::render('Admin/Dashboard', [
            'stats' => $stats,
            'recent_users' => $recent_users,
            'recent_products' => $recent_products,
        ]);
    }

    private function sellerDashboard()
    {
        $user = Auth::user();
        $products = $user->products()->latest()->get();
        $seller = $user->profile()->first();

        $isVerified = $seller && $seller->is_verified;
        $isApproved = $seller && $seller->is_approved;

        $stats = [
            'total_products' => $products->count(),
            'active_products' => $products->where('is_active', true)->count(),
            'inactive_products' => $products->where('is_active', false)->count(),
            'is_verified' => $isVerified,
            'is_approved' => $isApproved,
        ];

        $verificationMessage = null;
        if (!$isApproved) {
            $verificationMessage = 'Your seller account is pending approval. You will be notified once your account is approved.';
        }

        return Inertia::render('Seller/Dashboard', [
            'stats' => $stats,
            'products' => $products,
            'seller' => $seller,
            'verification_message' => $verificationMessage,
            'approval_status' => $isApproved,
        ]);
    }

    private function userDashboard(Request $request)
    {
        // Build query for products
        $query = Product::with(['seller', 'seller.profile:id,user_id,city,state,country'])
            ->where('is_active', true)
            ->FromApprovedSellers();

        // Apply category filter
        if ($request->filled('category')) {
            $query->where('category_id', $request->category);
        }

        // Apply search filter
        if ($request->filled('search')) {
            $searchTerm = '%' . $request->search . '%';
            $query->where(function ($q) use ($searchTerm) {
                $q->where('title', 'like', $searchTerm)
                  ->orWhere('description', 'like', $searchTerm);
            });
        }

        // Apply location filter
        if ($request->filled('location')) {
            $locationInput = trim($request->location);
            $locationTerms = array_map('trim', explode(',', $locationInput));

            $query->whereHas('seller.profile', function ($q) use ($locationTerms, $locationInput) {
                $q->where(function($subQuery) use ($locationTerms, $locationInput) {
                    foreach ($locationTerms as $term) {
                        if (!empty($term)) {
                            $termPattern = '%' . $term . '%';
                            $subQuery->orWhere('city', 'like', $termPattern)
                                     ->orWhere('state', 'like', $termPattern)
                                     ->orWhere('country', 'like', $termPattern);
                        }
                    }
                    $subQuery->orWhereRaw("CONCAT_WS(', ', city, state, country) LIKE ?", ['%' . $locationInput . '%']);
                });
            });
        }

        // Get products
        $recent_products = $query->inRandomOrder()->take(8)->get();

        // Get categories
        $categories = Category::where('is_active', true)->get(['id', 'name']);

        // Get locations
        $locations = $this->getLocationsList();

        return Inertia::render('User/Dashboard', [
            'recent_products' => $recent_products,
            'categories' => $categories,
            'locations' => $locations,
            'filters' => $request->only(['category', 'search', 'location']),
        ]);
    }

    private function getLocationsList()
    {
        $locationExpression = "NULLIF(CONCAT_WS(', ', NULLIF(city, ''), NULLIF(state, ''), NULLIF(country, '')), '')";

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
}
