<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        // Create roles
        $roles = [
            ['name' => 'user', 'guard_name' => 'web'],
            ['name' => 'seller', 'guard_name' => 'web'],
            ['name' => 'admin', 'guard_name' => 'web'],
        ];

        foreach ($roles as $roleData) {
            Role::firstOrCreate(['name' => $roleData['name']], $roleData);
        }

        // Create permissions
        $permissions = [
            // Product permissions
            'view products',
            'create products',
            'edit products',
            'delete products',
            // User permissions
            'view users',
            'edit users',
            'delete users',
            // Sale permissions
            'view sales',
            'manage sales',
            // Admin permissions
            'access admin',
            'view analytics',
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate(['name' => $permission]);
        }

        // Assign permissions to roles
        $userRole = Role::findByName('user');
        $userRole->givePermissionTo([
            'view products',
        ]);

        $sellerRole = Role::findByName('seller');
        $sellerRole->givePermissionTo([
            'view products',
            'create products',
            'edit products',
            'delete products',
            'view sales',
            'manage sales',
            'view analytics',
        ]);

        $adminRole = Role::findByName('admin');
        $adminRole->givePermissionTo(Permission::all());

        // Create default users for each role
        $this->createDefaultUsers();

        // Create additional test users
        $this->createTestUsers();

        // Enable 2FA for all seller and admin users
        $this->enableTwoFactorAuth();
    }

    private function createDefaultUsers(): void
    {
        // Admin user
        $admin = User::firstOrCreate(
            ['email' => 'admin@marketplace.com'],
            [
                'name' => 'Admin User',
                'email' => 'admin@marketplace.com',
                'password' => Hash::make('password'),
                'email_verified_at' => now(),
                'is_active' => true,
                'phone' => '+234' . str_pad(rand(7000000000, 7999999999), 10, '0', STR_PAD_LEFT), // Add unique phone
                'two_factor_enabled' => true, // Enable 2FA by default
            ]
        );
        if (!$admin->hasRole('admin')) {
            $admin->assignRole('admin');
        }

        // Seller user
        $seller = User::firstOrCreate(
            ['email' => 'seller@marketplace.com'],
            [
                'name' => 'Seller User',
                'email' => 'seller@marketplace.com',
                'password' => Hash::make('password'),
                'email_verified_at' => now(),
                'is_active' => true,
                'phone' => '+234' . str_pad(rand(8000000000, 8999999999), 10, '0', STR_PAD_LEFT), // Add unique phone
                'two_factor_enabled' => true, // Enable 2FA by default
            ]
        );
        if (!$seller->hasRole('seller')) {
            $seller->assignRole('seller');
        }

        // Regular user
        $user = User::firstOrCreate(
            ['email' => 'user@marketplace.com'],
            [
                'name' => 'Regular User',
                'email' => 'user@marketplace.com',
                'password' => Hash::make('password'),
                'email_verified_at' => now(),
                'is_active' => true,
                'phone' => '+234' . str_pad(rand(9000000000, 9999999999), 10, '0', STR_PAD_LEFT), // Add unique phone
            ]
        );
        if (!$user->hasRole('user')) {
            $user->assignRole('user');
        }
    }

    private function createTestUsers(): void
    {
        // Create 5 test sellers
        for ($i = 1; $i <= 5; $i++) {
            $seller = User::firstOrCreate(
                ['email' => "seller{$i}@marketplace.com"],
                [
                    'name' => "Test Seller {$i}",
                    'email' => "seller{$i}@marketplace.com",
                    'password' => Hash::make('password'),
                    'email_verified_at' => now(),
                    'is_active' => true,
                    'phone' => '+234' . str_pad(rand(8000000000 + $i*1000, 8999999999), 10, '0', STR_PAD_LEFT), // Add unique phone
                    'two_factor_enabled' => true, // Enable 2FA by default
                ]
            );
            if (!$seller->hasRole('seller')) {
                $seller->assignRole('seller');
            }
        }

        // Create 10 test users
        for ($i = 1; $i <= 10; $i++) {
            $user = User::firstOrCreate(
                ['email' => "user{$i}@marketplace.com"],
                [
                    'name' => "Test User {$i}",
                    'email' => "user{$i}@marketplace.com",
                    'password' => Hash::make('password'),
                    'email_verified_at' => now(),
                    'is_active' => rand(0, 1) ? true : false,
                    'phone' => '+234' . str_pad(rand(9000000000 + $i*1000, 9999999999), 10, '0', STR_PAD_LEFT), // Add unique phone
                ]
            );
            if (!$user->hasRole('user')) {
                $user->assignRole('user');
            }
        }
    }

    /**
     * Enable 2FA for all seller and admin users.
     */
    private function enableTwoFactorAuth(): void
    {
        // Get all seller and admin users
        $users = User::role(['seller', 'admin'])->get();

        foreach ($users as $user) {
            if (!$user->two_factor_enabled) {
                $user->two_factor_enabled = true;
                $user->save();
            }

            // Ensure each user has a unique phone number
            if (!$user->phone) {
                $prefix = $user->hasRole('admin') ? '7' : '8';
                $user->phone = '+234' . $prefix . str_pad(rand(100000000, 999999999), 9, '0', STR_PAD_LEFT);
                $user->save();
            }
        }
    }
}
