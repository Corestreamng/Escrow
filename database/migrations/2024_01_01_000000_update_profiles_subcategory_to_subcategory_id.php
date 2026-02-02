<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::table('profiles', function (Blueprint $table) {
            // Add subcategory_id column
            $table->unsignedBigInteger('subcategory_id')->nullable()->after('category_id');
            
            // Add foreign key constraint
            $table->foreign('subcategory_id')->references('id')->on('subcategories')->onDelete('set null');
            
            // Drop the old subcategory column if it exists
            if (Schema::hasColumn('profiles', 'subcategory')) {
                $table->dropColumn('subcategory');
            }
        });
    }

    public function down()
    {
        Schema::table('profiles', function (Blueprint $table) {
            // Drop foreign key and column
            $table->dropForeign(['subcategory_id']);
            $table->dropColumn('subcategory_id');
            
            // Add back the old subcategory column
            $table->string('subcategory')->nullable()->after('category_id');
        });
    }
};
