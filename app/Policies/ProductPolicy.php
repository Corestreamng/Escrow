<?php

namespace App\Policies;

use App\Models\Product;
use App\Models\User;
use Illuminate\Auth\Access\HandlerInterface;

class ProductPolicy
{
    public function viewAny(User $user): bool
    {
        return true; // Anyone can view the product list
    }

    public function view(User $user, Product $product): bool
    {
        return true; // Anyone can view product details
    }

    public function create(User $user): bool
    {
        return $user->hasRole('seller') || $user->hasRole('admin');
    }

    public function update(User $user, Product $product): bool
    {
        return $user->id == $product->seller_id || $user->hasRole('admin');
    }

    public function delete(User $user, Product $product): bool
    {
        return $user->id == $product->seller_id || $user->hasRole('admin');
    }
}
