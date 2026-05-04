<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use App\Models\Cart;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Admin user
        $admin = User::create([
            'name'           => 'Admin User',
            'first_name'     => 'Admin',
            'last_name'      => 'User',
            'middle_initial' => 'A',
            'email'          => 'admin@musiczone.ph',
            'phone'          => '09000000000',
            'password'       => bcrypt('password'),
            'city'           => 'Manila',
            'province'       => 'Metro Manila',
            'type'           => 'admin',
        ]);

        // Test customer
        $customer = User::create([
            'name'           => 'Juan Dela Cruz',
            'first_name'     => 'Juan',
            'last_name'      => 'Dela Cruz',
            'middle_initial' => 'D',
            'email'          => 'juan@example.com',
            'phone'          => '09111111111',
            'password'       => bcrypt('password'),
            'city'           => 'Cebu City',
            'province'       => 'Cebu',
            'type'           => 'customer',
        ]);
        Cart::create(['user_id' => $customer->id]);

        // Categories
        $categories = [
            ['name' => 'Headphones',  'slug' => 'headphones',  'description' => 'Over-ear and on-ear headphones'],
            ['name' => 'Earphones',   'slug' => 'earphones',   'description' => 'In-ear monitors and earphones'],
            ['name' => 'Earbuds',     'slug' => 'earbuds',     'description' => 'True wireless earbuds'],
            ['name' => 'Speakers',    'slug' => 'speakers',    'description' => 'Portable and desktop speakers'],
            ['name' => 'Amplifiers',  'slug' => 'amplifiers',  'description' => 'Headphone amplifiers and DACs'],
            ['name' => 'Accessories', 'slug' => 'accessories', 'description' => 'Cables, cases and more'],
        ];

        foreach ($categories as $cat) {
            Category::create(array_merge($cat, ['is_active' => true]));
        }

        // Products
        $productsData = [
            [
                'category_slug' => 'headphones',
                'name' => 'MusicZone Pro X1',
                'price' => 8999,
                'original_price' => 11999,
                'brand' => 'MusicZone',
                'connectivity' => 'wireless',
                'color' => 'Midnight Black',
                'short_description' => 'Studio-grade wireless headphones with 40hr battery',
                'description' => 'Experience studio-quality audio with the MusicZone Pro X1. Features active noise cancellation, 40-hour battery life, and premium leather ear cushions.',
                'stock' => 50,
                'is_featured' => true,
                'rating' => 4.8,
                'reviews_count' => 234,
            ],
            [
                'category_slug' => 'headphones',
                'name' => 'MusicZone Studio 500',
                'price' => 5499,
                'original_price' => 6999,
                'brand' => 'MusicZone',
                'connectivity' => 'wired',
                'color' => 'Silver',
                'short_description' => 'Professional studio monitoring headphones',
                'description' => 'Flat response studio headphones ideal for mixing and mastering. 50mm drivers with extended frequency response.',
                'stock' => 30,
                'is_featured' => true,
                'rating' => 4.7,
                'reviews_count' => 189,
            ],
            [
                'category_slug' => 'earbuds',
                'name' => 'MusicZone Air Pods Z',
                'price' => 3499,
                'original_price' => 4299,
                'brand' => 'MusicZone',
                'connectivity' => 'bluetooth',
                'color' => 'Pearl White',
                'short_description' => 'True wireless earbuds with spatial audio',
                'description' => 'Crystal-clear sound in a compact package. IP54 water resistant, 8hr battery + 24hr case.',
                'stock' => 100,
                'is_featured' => true,
                'rating' => 4.6,
                'reviews_count' => 412,
            ],
            [
                'category_slug' => 'earphones',
                'name' => 'MusicZone IEM Pro',
                'price' => 4999,
                'original_price' => null,
                'brand' => 'MusicZone',
                'connectivity' => 'wired',
                'color' => 'Gunmetal',
                'short_description' => 'In-ear monitors for audiophiles',
                'description' => 'Dual-driver in-ear monitors with detachable cable. Perfect for stage monitoring and critical listening.',
                'stock' => 40,
                'is_featured' => false,
                'rating' => 4.9,
                'reviews_count' => 87,
            ],
            [
                'category_slug' => 'speakers',
                'name' => 'MusicZone Bass Cube 360',
                'price' => 6999,
                'original_price' => 8999,
                'brand' => 'MusicZone',
                'connectivity' => 'bluetooth',
                'color' => 'Graphite',
                'short_description' => '360° surround sound portable speaker',
                'description' => '20W omnidirectional speaker with deep bass and 18hr battery. Perfect for outdoor and home use.',
                'stock' => 60,
                'is_featured' => true,
                'rating' => 4.5,
                'reviews_count' => 156,
            ],
            [
                'category_slug' => 'speakers',
                'name' => 'MusicZone Mini BT',
                'price' => 1299,
                'original_price' => 1799,
                'brand' => 'MusicZone',
                'connectivity' => 'bluetooth',
                'color' => 'Blue',
                'short_description' => 'Ultra-portable pocket speaker',
                'description' => 'Pocket-sized speaker with surprisingly powerful sound. IPX5 waterproof, 12hr battery.',
                'stock' => 150,
                'is_featured' => false,
                'rating' => 4.3,
                'reviews_count' => 298,
            ],
            [
                'category_slug' => 'amplifiers',
                'name' => 'MusicZone DAC/AMP V2',
                'price' => 12999,
                'original_price' => null,
                'brand' => 'MusicZone',
                'connectivity' => 'wired',
                'color' => 'Aluminum Silver',
                'short_description' => 'Desktop DAC and headphone amplifier',
                'description' => 'High-fidelity USB DAC with balanced output. Supports up to 32-bit/384kHz and DSD512.',
                'stock' => 20,
                'is_featured' => true,
                'rating' => 4.9,
                'reviews_count' => 45,
            ],
            [
                'category_slug' => 'headphones',
                'name' => 'MusicZone Lite 200',
                'price' => 2199,
                'original_price' => 2999,
                'brand' => 'MusicZone',
                'connectivity' => 'wireless',
                'color' => 'Rose Gold',
                'short_description' => 'Everyday wireless headphones for everyone',
                'description' => 'Lightweight foldable wireless headphones with 25hr battery. Perfect everyday companion.',
                'stock' => 80,
                'is_featured' => false,
                'rating' => 4.2,
                'reviews_count' => 521,
            ],
            [
                'category_slug' => 'accessories',
                'name' => 'Premium Balanced Cable 4.4mm',
                'price' => 899,
                'original_price' => null,
                'brand' => 'MusicZone',
                'connectivity' => 'wired',
                'color' => 'Black/Silver',
                'short_description' => '4.4mm balanced headphone cable 2m',
                'description' => 'High-quality OFC copper balanced cable with 4.4mm Pentaconn plug. 2 meters length.',
                'stock' => 200,
                'is_featured' => false,
                'rating' => 4.7,
                'reviews_count' => 63,
            ],
            [
                'category_slug' => 'earbuds',
                'name' => 'MusicZone Sport Fit',
                'price' => 2499,
                'original_price' => 3199,
                'brand' => 'MusicZone',
                'connectivity' => 'bluetooth',
                'color' => 'Neon Green',
                'short_description' => 'Sports earbuds with ear hooks',
                'description' => 'Secure-fit sport earbuds with IP67 rating. Designed for active lifestyles with 30hr total playtime.',
                'stock' => 75,
                'is_featured' => false,
                'rating' => 4.4,
                'reviews_count' => 178,
            ],
            [
                'category_slug' => 'headphones',
                'name' => 'MusicZone Hybrid ANC',
                'price' => 7499,
                'original_price' => 9999,
                'brand' => 'MusicZone',
                'connectivity' => 'wireless',
                'color' => 'Champagne Gold',
                'short_description' => 'Hybrid ANC headphones with LDAC support',
                'description' => 'Advanced hybrid active noise cancellation up to -40dB. LDAC hi-res audio wireless support.',
                'stock' => 35,
                'is_featured' => true,
                'rating' => 4.8,
                'reviews_count' => 143,
            ],
            [
                'category_slug' => 'earphones',
                'name' => 'MusicZone Classic E50',
                'price' => 799,
                'original_price' => null,
                'brand' => 'MusicZone',
                'connectivity' => 'wired',
                'color' => 'Black',
                'short_description' => 'Classic wired earphones with mic',
                'description' => 'Reliable wired earphones with in-line microphone. Compatible with all 3.5mm devices.',
                'stock' => 300,
                'is_featured' => false,
                'rating' => 4.0,
                'reviews_count' => 892,
            ],
        ];

        foreach ($productsData as $data) {
            $categorySlug = $data['category_slug'];
            $category = Category::where('slug', $categorySlug)->first();
            unset($data['category_slug']);

            Product::create(array_merge($data, [
                'category_id' => $category->id,
                'slug'        => Str::slug($data['name']),
                'is_active'   => true,
                'thumbnail'   => null,
                'images'      => [],
                'sku'         => 'MZ-' . strtoupper(Str::random(6)),
            ]));
        }
    }
}
