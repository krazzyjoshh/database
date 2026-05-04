<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $query = Product::with('category')->where('is_active', true);

        if ($request->category) {
            $query->whereHas('category', fn($q) => $q->where('slug', $request->category));
        }

        if ($request->brand) {
            $query->where('brand', $request->brand);
        }

        if ($request->connectivity) {
            $query->where('connectivity', $request->connectivity);
        }

        if ($request->min_price) {
            $query->where('price', '>=', $request->min_price);
        }

        if ($request->max_price) {
            $query->where('price', '<=', $request->max_price);
        }

        if ($request->search) {
            $query->where(function ($q) use ($request) {
                $q->where('name', 'like', "%{$request->search}%")
                  ->orWhere('description', 'like', "%{$request->search}%")
                  ->orWhere('brand', 'like', "%{$request->search}%");
            });
        }

        if ($request->is_featured) {
            $query->where('is_featured', true);
        }

        $sort = $request->sort ?? 'created_at';
        $dir  = $request->dir ?? 'desc';
        $query->orderBy($sort, $dir);

        $products = $query->paginate($request->per_page ?? 12);

        return response()->json($products);
    }

    public function show($slug)
    {
        $product = Product::with('category')
            ->where('slug', $slug)
            ->where('is_active', true)
            ->firstOrFail();
        return response()->json(['product' => $product]);
    }

    public function featured()
    {
        $products = Product::with('category')
            ->where('is_active', true)
            ->where('is_featured', true)
            ->take(8)
            ->get();
        return response()->json(['products' => $products]);
    }
}
