<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('first_name')->after('id')->nullable();
            $table->string('last_name')->after('first_name')->nullable();
            $table->string('middle_initial', 5)->after('last_name')->nullable();
            $table->string('phone', 20)->after('middle_initial')->nullable();
            $table->string('city')->after('phone')->nullable();
            $table->string('province')->after('city')->nullable();
            $table->string('address')->after('province')->nullable();
            $table->string('gender')->after('address')->nullable();
            $table->date('birthdate')->after('gender')->nullable();
            $table->string('profile_picture')->after('birthdate')->nullable();
            $table->enum('type', ['customer', 'admin'])->default('customer')->after('profile_picture');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'first_name', 'last_name', 'middle_initial', 'phone',
                'city', 'province', 'address', 'gender', 'birthdate',
                'profile_picture', 'type'
            ]);
        });
    }
};
