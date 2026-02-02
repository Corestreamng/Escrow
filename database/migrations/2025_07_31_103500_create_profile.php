<?php

        use Illuminate\Database\Migrations\Migration;
        use Illuminate\Database\Schema\Blueprint;
        use Illuminate\Support\Facades\Schema;

        return new class extends Migration
        {
            public function up(): void
            {
                Schema::create('profiles', function (Blueprint $table) {
                    $table->id();
                    $table->foreignId('user_id')->constrained()->onDelete('cascade');
                    $table->string('phone')->nullable();
                    $table->string('whatsapp_number')->nullable();
                    $table->string('business_name')->nullable();
                    $table->text('business_description')->nullable();
                    $table->text('address')->nullable();
                    $table->string('city')->nullable();
                    $table->string('state')->nullable();
                    $table->string('country')->nullable();
                    $table->string('profile_image')->nullable();
                    $table->boolean('is_verified')->default(false);
                    $table->timestamps();
                });
            }

            public function down(): void
            {
                Schema::dropIfExists('profiles');
            }
        };
