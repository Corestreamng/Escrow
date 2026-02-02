<?php

use App\Http\Controllers\Admin\AdminController;
use App\Http\Controllers\Admin\AdminSaleController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\SaleController;
use App\Http\Controllers\SellerProfileController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

    Route::aliasMiddleware('verified', \App\Http\Middleware\EnsureEmailIsVerified::class);

Route::get('/', [HomeController::class, 'index'])->name('home');


// Public routes
Route::get('/products', [ProductController::class, 'index'])->name('products.index');
Route::get('/products/{product}', [ProductController::class, 'show'])->name('products.show');



// Authenticated routes
Route::middleware(['auth', 'verified'])->group(function () {
//    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('/dashboard', [DashboardController::class, 'index'])
        ->middleware('seller.profile')
        ->name('dashboard');
    // Profile routes
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
    //    Seller profile routes
    Route::get('/seller/profile/create', [SellerProfileController::class, 'create'])->name('seller.profile.create');
    Route::post('/seller/profile', [SellerProfileController::class, 'store'])->name('seller.profile.store');
    Route::get('/seller/profile/edit', [SellerProfileController::class, 'edit'])->name('seller.profile.edit');
    Route::put('/seller/profile', [SellerProfileController::class, 'update'])->name('seller.profile.update');

    // Sale routes
    Route::post('/products/{product}/buy', [SaleController::class, 'initiateSale'])->name('sales.initiate');
    Route::get('/my-purchases', [SaleController::class, 'buyerSales'])->name('sales.buyer.index');
    Route::get('/my-purchases/{sale}', [SaleController::class, 'buyerSaleShow'])->name('sales.buyer.show');
    Route::post('/my-purchases/{sale}/rate', [SaleController::class, 'submitRating'])->name('sales.submit-rating');

});

// Seller routes
Route::middleware(['auth','verified', 'role:seller,admin'])->prefix('seller')->group(function () {
    Route::get('/categories/{category}/subcategories', [ProductController::class, 'getSubcategoriesByCategory'])
        ->name('seller.categories.subcategories');
    Route::get('/products/seller', [ProductController::class, 'indexBySeller'])->name('products.seller.index');
    Route::get('/products/create', [ProductController::class, 'create'])->name('products.create');
    Route::get('/products/{product}/view', [ProductController::class, 'view'])->name('products.view');
    Route::post('/products', [ProductController::class, 'store'])->name('products.store');
    Route::get('/products/{product}/edit', [ProductController::class, 'edit'])->name('products.edit');
    Route::patch('/products/{product}', [ProductController::class, 'update'])->name('products.update');
    Route::delete('/products/{product}', [ProductController::class, 'destroy'])->name('products.destroy');

    // Sales routes
    Route::get('/sales', [SaleController::class, 'sellerSales'])->name('sales.seller.index');
    Route::get('/sales/{sale}', [SaleController::class, 'sellerSaleShow'])->name('sales.seller.show');
    Route::patch('/sales/{sale}', [SaleController::class, 'updateSaleStatus'])->name('sales.update');
});

// Admin routes
Route::middleware(['auth','verified', 'role:admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/', [AdminController::class, 'dashboard'])->name('dashboard');
    Route::patch('/sellers/{user}/toggle-approval', [AdminController::class, 'toggleSellerApproval'])
    ->name('sellers.toggle-approval');

    Route::get('/seller-database', [AdminController::class, 'sellerDatabase'])->name('seller.database');
    // User management
    Route::get('/users', [AdminController::class, 'users'])->name('users');
    Route::get('/users/create', [AdminController::class, 'createUser'])->name('users.create');
    Route::post('/users', [AdminController::class, 'storeUser'])->name('users.store');
    Route::get('/users/{user}/edit', [AdminController::class, 'editUser'])->name('users.edit');
    Route::patch('/users/{user}', [AdminController::class, 'updateUser'])->name('users.update');
    Route::delete('/users/{user}', [AdminController::class, 'destroyUser'])->name('users.destroy');
    Route::patch('/users/{user}/toggle-status', [AdminController::class, 'toggleUserStatus'])->name('users.toggle-status');

    // Product management
    Route::get('/products', [AdminController::class, 'products'])->name('products');
    Route::get('/products/create', [AdminController::class, 'createProduct'])->name('products.create');
    Route::post('/products', [AdminController::class, 'storeProduct'])->name('products.store');
    Route::get('/products/{product}', [AdminController::class, 'showProduct'])->name('products.show');
    Route::get('/products/{product}/edit', [AdminController::class, 'editProduct'])->name('products.edit');
    Route::patch('/products/{product}', [AdminController::class, 'updateProduct'])->name('products.update');
    Route::delete('/products/{product}', [AdminController::class, 'destroyProduct'])->name('products.destroy');
    Route::patch('/products/{product}/toggle-status', [AdminController::class, 'toggleProductStatus'])->name('products.toggle-status');

    // Category management
    Route::get('/categories', [AdminController::class, 'categories'])->name('categories');
    Route::get('/categories/create', [AdminController::class, 'createCategory'])->name('categories.create');
    Route::post('/categories', [AdminController::class, 'storeCategory'])->name('categories.store');
    Route::get('/categories/{category}/edit', [AdminController::class, 'editCategory'])->name('categories.edit');
    Route::patch('/categories/{category}', [AdminController::class, 'updateCategory'])->name('categories.update');
    Route::delete('/categories/{category}', [AdminController::class, 'destroyCategory'])->name('categories.destroy');
    Route::patch('/categories/{category}/toggle-status', [AdminController::class, 'toggleCategoryStatus'])->name('categories.toggle-status');

    // Subcategory management
    Route::get('/subcategories', [AdminController::class, 'subcategories'])->name('subcategories');
    Route::get('/subcategories/create', [AdminController::class, 'createSubcategory'])->name('subcategories.create');
    Route::post('/subcategories', [AdminController::class, 'storeSubcategory'])->name('subcategories.store');
    Route::get('/subcategories/{subcategory}/edit', [AdminController::class, 'editSubcategory'])->name('subcategories.edit');
    Route::patch('/subcategories/{subcategory}', [AdminController::class, 'updateSubcategory'])->name('subcategories.update');
    Route::delete('/subcategories/{subcategory}', [AdminController::class, 'destroySubcategory'])->name('subcategories.destroy');
    Route::patch('/subcategories/{subcategory}/toggle-status', [AdminController::class, 'toggleSubcategoryStatus'])->name('subcategories.toggle-status');
    Route::get('/categories/{category}/subcategories', [AdminController::class, 'getSubcategoriesByCategory'])->name('categories.subcategories');

    // Analytics
    Route::get('/analytics', [AdminController::class, 'analytics'])->name('analytics');

    // Sellers management
    Route::get('/sellers', [AdminController::class, 'sellers'])->name('sellers');
    Route::get('/sellers/{seller}', [AdminController::class, 'showSeller'])->name('sellers.show');
    Route::patch('/sellers/{seller}/toggle-status', [AdminController::class, 'toggleSellerStatus'])->name('sellers.toggle-status');

    // Sales management
    Route::get('/sales', [AdminSaleController::class, 'index'])->name('sales.index');
    Route::get('/sales/{sale}', [AdminSaleController::class, 'show'])->name('sales.show');
    Route::patch('/sales/{sale}', [AdminSaleController::class, 'update'])->name('sales.update');
});



require __DIR__.'/auth.php';
require __DIR__.'/auth.php';
