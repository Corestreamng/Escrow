<?php

        use Illuminate\Database\Migrations\Migration;
        use Illuminate\Database\Schema\Blueprint;
        use Illuminate\Support\Facades\Schema;

        return new class extends Migration
        {
            public function up(): void
            {
                Schema::create('product_analytics', function (Blueprint $table) {
                    $table->id();
                    $table->foreignId('product_id')->constrained()->onDelete('cascade');
                    $table->bigInteger('views_count')->default(0);
                    $table->bigInteger('buy_clicks_count')->default(0);
                    $table->bigInteger('whatsapp_clicks_count')->default(0);
                    $table->timestamps();

                    $table->unique('product_id');
                });
            }

            public function down(): void
            {
                Schema::dropIfExists('product_analytics');
            }
        };
