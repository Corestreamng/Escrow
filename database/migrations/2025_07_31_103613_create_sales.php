<?php

        use Illuminate\Database\Migrations\Migration;
        use Illuminate\Database\Schema\Blueprint;
        use Illuminate\Support\Facades\Schema;

        return new class extends Migration
        {
            public function up(): void
            {
                Schema::create('sales', function (Blueprint $table) {
                    $table->id();
                    $table->string('reference_id')->unique();
                    $table->foreignId('buyer_id')->constrained('users')->onDelete('cascade');
                    $table->foreignId('seller_id')->constrained('users')->onDelete('cascade');
                    $table->foreignId('product_id')->constrained()->onDelete('cascade');
                    $table->enum('status', ['pending', 'completed', 'cancelled'])->default('pending');
                    $table->integer('quantity')->default(1);
                    $table->decimal('total_amount', 10, 2);
                    $table->text('seller_remarks')->nullable();
                    $table->timestamp('whatsapp_clicked_at')->nullable();
                    $table->timestamps();

                    $table->index(['buyer_id', 'seller_id', 'product_id', 'status']);
                });
            }

            public function down(): void
            {
                Schema::dropIfExists('sales');
            }
        };
