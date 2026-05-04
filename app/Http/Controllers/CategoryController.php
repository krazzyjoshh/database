<?php

namespace App\Http\Controllers;

use App\Models\Category;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    public function index()
    {
        $categories = Category::where('is_active', true)
            ->withCount('products')
            ->get();
        return response()->json(['categories' => $categories]);
    }

    public function show($slug)
    {
        $category = Category::where('slug', $slug)
            ->where('is_active', true)
            ->with(['products' => function ($q) {
                $q->where('is_active', true)->take(12);
            }])
            ->firstOrFail();
        return response()->json(['category' => $category]);
    }
}
