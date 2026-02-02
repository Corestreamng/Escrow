<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // First update any NULL phone values to a temporary value
        DB::table('users')
            ->whereNull('phone')
            ->update(['phone' => 'temp_' . uniqid()]);

        // Now make phone not nullable and add the unique constraint
        Schema::table('users', function (Blueprint $table) {
            $table->string('phone')->nullable(false)->change();
            $table->unique('phone');
        });

        // Add additional fields to profiles table for sellers
        Schema::table('profiles', function (Blueprint $table) {
            if (!Schema::hasColumn('profiles', 'postal_code')) {
                $table->string('postal_code')->nullable()->after('country');
            }

            if (!Schema::hasColumn('profiles', 'products_sold')) {
                $table->string('products_sold')->nullable()->after('business_description');
            }

            if (!Schema::hasColumn('profiles', 'category_id')) {
                $table->unsignedBigInteger('category_id')->nullable()->after('products_sold');
                $table->foreign('category_id')->references('id')->on('categories');
            }

            if (!Schema::hasColumn('profiles', 'subcategory')) {
                $table->string('subcategory')->nullable()->after('category_id');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('profiles', function (Blueprint $table) {
            if (Schema::hasColumn('profiles', 'category_id')) {
                $table->dropForeign(['category_id']);
            }

            $columns = ['postal_code', 'products_sold', 'category_id', 'subcategory'];
            foreach ($columns as $column) {
                if (Schema::hasColumn('profiles', $column)) {
                    $table->dropColumn($column);
                }
            }
        });

        Schema::table('users', function (Blueprint $table) {
            $table->dropUnique(['phone']);
            $table->string('phone')->nullable()->change();
        });
    }
};
