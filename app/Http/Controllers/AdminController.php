<?php

namespace App\Http\Controllers;

use App\Models\AdminMessage;
use App\Models\Category;
use App\Models\Order;
use App\Models\OrderTracking;
use App\Models\Product;
use App\Models\User;
use App\Models\UserNotification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class AdminController extends Controller
{
    private array $orderStatuses = [
        'pending', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered', 'cancelled', 'refunded',
    ];

    private function authorizeAdmin(Request $request): void
    {
        abort_if($request->user()?->type !== 'admin', 403, 'Admin access required');
    }

    public function dashboard(Request $request)
    {
        $this->authorizeAdmin($request);

        $totalRevenue = Order::whereNotIn('status', ['cancelled', 'refunded'])->sum('total');
        $ordersByStatus = Order::selectRaw('status, count(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        return response()->json([
            'stats' => [
                'revenue' => (float) $totalRevenue,
                'orders' => Order::count(),
                'pending_orders' => Order::whereIn('status', ['pending', 'confirmed', 'processing'])->count(),
                'products' => Product::count(),
                'customers' => User::where('type', 'customer')->count(),
                'low_stock' => Product::where('stock', '<=', 10)->count(),
            ],
            'orders_by_status' => $ordersByStatus,
            'recent_orders' => Order::with(['user', 'items'])
                ->latest()
                ->take(6)
                ->get(),
            'low_stock_products' => Product::with('category')
                ->where('stock', '<=', 10)
                ->orderBy('stock')
                ->take(8)
                ->get(),
        ]);
    }

    public function products(Request $request)
    {
        $this->authorizeAdmin($request);

        $query = Product::with('category');

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('brand', 'like', "%{$search}%")
                    ->orWhere('sku', 'like', "%{$search}%")
                    ->orWhere('model', 'like', "%{$search}%");
            });
        }

        if ($request->filled('category_id')) {
            $query->where('category_id', $request->category_id);
        }

        if ($request->filled('brand')) {
            $query->where('brand', $request->brand);
        }

        if ($request->filled('status')) {
            $query->where('is_active', $request->status === 'active');
        }

        if ($request->stock === 'low') {
            $query->where('stock', '<=', 10);
        }

        return response()->json($query->latest()->paginate($request->per_page ?? 12));
    }

    public function storeProduct(Request $request)
    {
        $this->authorizeAdmin($request);

        $data = $this->validateProduct($request);
        $data = $this->normalizeProductData($request, $data);
        $data['slug'] = $this->uniqueSlug($data['name']);
        $data['sku'] = $data['sku'] ?? 'MZ-' . strtoupper(Str::random(6));

        if ($request->hasFile('thumbnail')) {
            $path = $request->file('thumbnail')->store('products', 'public');
            $data['thumbnail'] = $path;
            $data['images'] = [$path];
        }

        $product = Product::create($data);

        return response()->json([
            'message' => 'Product created',
            'product' => $product->load('category'),
        ], 201);
    }

    public function updateProduct(Request $request, Product $product)
    {
        $this->authorizeAdmin($request);

        $data = $this->validateProduct($request, $product);
        $data = $this->normalizeProductData($request, $data);
        $data['slug'] = $this->uniqueSlug($data['name'], $product->id);

        if ($request->hasFile('thumbnail')) {
            if ($product->thumbnail) {
                Storage::disk('public')->delete($product->thumbnail);
            }
            $path = $request->file('thumbnail')->store('products', 'public');
            $data['thumbnail'] = $path;
            $data['images'] = [$path];
        }

        $product->update($data);

        return response()->json([
            'message' => 'Product updated',
            'product' => $product->fresh('category'),
        ]);
    }

    public function categories(Request $request)
    {
        $this->authorizeAdmin($request);

        $query = Category::withCount('products')->latest();

        if ($request->filled('search')) {
            $query->where(function ($q) use ($request) {
                $q->where('name', 'like', "%{$request->search}%")
                    ->orWhere('slug', 'like', "%{$request->search}%");
            });
        }

        return response()->json(['categories' => $query->get()]);
    }

    public function storeCategory(Request $request)
    {
        $this->authorizeAdmin($request);

        $data = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'is_active' => 'sometimes',
        ]);

        $data['slug'] = $this->uniqueCategorySlug($data['name']);
        $data['is_active'] = $request->boolean('is_active', true);

        return response()->json([
            'message' => 'Category created',
            'category' => Category::create($data),
        ], 201);
    }

    public function updateCategory(Request $request, Category $category)
    {
        $this->authorizeAdmin($request);

        $data = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'is_active' => 'sometimes',
        ]);

        $data['slug'] = $this->uniqueCategorySlug($data['name'], $category->id);
        $data['is_active'] = $request->boolean('is_active', true);
        $category->update($data);

        return response()->json([
            'message' => 'Category updated',
            'category' => $category->fresh(),
        ]);
    }

    public function orders(Request $request)
    {
        $this->authorizeAdmin($request);

        $query = Order::with(['user', 'items'])->latest();

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('order_number', 'like', "%{$search}%")
                    ->orWhere('shipping_name', 'like', "%{$search}%")
                    ->orWhereHas('user', fn($u) => $u->where('email', 'like', "%{$search}%")
                        ->orWhere('name', 'like', "%{$search}%"));
            });
        }

        return response()->json($query->paginate($request->per_page ?? 12));
    }

    public function showOrder(Request $request, Order $order)
    {
        $this->authorizeAdmin($request);

        return response()->json(['order' => $order->load(['user', 'items.product', 'tracking'])]);
    }

    public function updateOrder(Request $request, Order $order)
    {
        $this->authorizeAdmin($request);

        $data = $request->validate([
            'status' => ['required', Rule::in($this->orderStatuses)],
            'payment_status' => 'nullable|in:pending,paid,failed,refunded',
            'description' => 'nullable|string',
            'location' => 'nullable|string|max:255',
        ]);

        $order->update([
            'status' => $data['status'],
            'payment_status' => $data['payment_status'] ?? $order->payment_status,
        ]);

        $statusLabel = Str::headline($data['status']);
        OrderTracking::create([
            'order_id' => $order->id,
            'status' => $data['status'],
            'description' => $data['description'] ?: "Order status updated to {$statusLabel}.",
            'location' => $data['location'] ?? null,
            'occurred_at' => now(),
        ]);

        UserNotification::create([
            'user_id' => $order->user_id,
            'title' => "Order {$statusLabel}",
            'message' => "Your order #{$order->order_number} is now {$statusLabel}.",
            'type' => 'order',
            'link' => "/orders/{$order->order_number}",
        ]);

        return response()->json([
            'message' => 'Order updated',
            'order' => $order->fresh(['user', 'items', 'tracking']),
        ]);
    }

    public function users(Request $request)
    {
        $this->authorizeAdmin($request);

        $query = User::withCount('orders')->latest();

        if ($request->filled('type')) {
            $query->where('type', $request->type);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('first_name', 'like', "%{$search}%")
                    ->orWhere('last_name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%");
            });
        }

        return response()->json($query->paginate($request->per_page ?? 12));
    }

    public function messages(Request $request)
    {
        $this->authorizeAdmin($request);

        return response()->json([
            'messages' => AdminMessage::with(['admin', 'user'])->latest()->paginate(10),
            'customers' => User::where('type', 'customer')->orderBy('first_name')->get(['id', 'name', 'first_name', 'last_name', 'email']),
        ]);
    }

    public function sendMessage(Request $request)
    {
        $this->authorizeAdmin($request);

        $data = $request->validate([
            'target_type' => 'required|in:all_customers,all_users,single_user',
            'user_id' => 'nullable|required_if:target_type,single_user|exists:users,id',
            'title' => 'required|string|max:255',
            'message' => 'required|string',
            'type' => 'required|in:info,promo,system,success,warning,order',
            'link' => 'nullable|string|max:255',
        ]);

        $recipients = User::query()
            ->when($data['target_type'] === 'all_customers', fn($q) => $q->where('type', 'customer'))
            ->when($data['target_type'] === 'single_user', fn($q) => $q->where('id', $data['user_id']))
            ->get();

        foreach ($recipients as $recipient) {
            UserNotification::create([
                'user_id' => $recipient->id,
                'title' => $data['title'],
                'message' => $data['message'],
                'type' => $data['type'],
                'link' => $data['link'] ?? null,
            ]);
        }

        $message = AdminMessage::create([
            'admin_id' => $request->user()->id,
            'user_id' => $data['target_type'] === 'single_user' ? $data['user_id'] : null,
            'target_type' => $data['target_type'],
            'title' => $data['title'],
            'message' => $data['message'],
            'type' => $data['type'],
            'link' => $data['link'] ?? null,
            'sent_count' => $recipients->count(),
        ]);

        return response()->json([
            'message' => 'Message sent',
            'admin_message' => $message->load(['admin', 'user']),
        ], 201);
    }

    public function notifications(Request $request)
    {
        $this->authorizeAdmin($request);

        return response()->json($request->user()
            ->notifications()
            ->latest()
            ->paginate(10));
    }

    private function validateProduct(Request $request, ?Product $product = null): array
    {
        return $request->validate([
            'category_id' => 'required|exists:categories,id',
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'short_description' => 'nullable|string',
            'price' => 'required|numeric|min:0',
            'original_price' => 'nullable|numeric|min:0',
            'stock' => 'required|integer|min:0',
            'sku' => ['nullable', 'string', 'max:255', Rule::unique('products', 'sku')->ignore($product?->id)],
            'brand' => 'nullable|string|max:255',
            'model' => 'nullable|string|max:255',
            'color' => 'nullable|string|max:255',
            'connectivity' => 'nullable|string|max:255',
            'is_featured' => 'sometimes',
            'is_active' => 'sometimes',
            'thumbnail' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:4096',
        ]);
    }

    private function normalizeProductData(Request $request, array $data): array
    {
        $data['is_featured'] = $request->boolean('is_featured');
        $data['is_active'] = $request->boolean('is_active', true);

        return $data;
    }

    private function uniqueSlug(string $name, ?int $ignoreId = null): string
    {
        $base = Str::slug($name);
        $slug = $base;
        $i = 2;

        while (Product::where('slug', $slug)->when($ignoreId, fn($q) => $q->where('id', '!=', $ignoreId))->exists()) {
            $slug = "{$base}-{$i}";
            $i++;
        }

        return $slug;
    }

    private function uniqueCategorySlug(string $name, ?int $ignoreId = null): string
    {
        $base = Str::slug($name);
        $slug = $base;
        $i = 2;

        while (Category::where('slug', $slug)->when($ignoreId, fn($q) => $q->where('id', '!=', $ignoreId))->exists()) {
            $slug = "{$base}-{$i}";
            $i++;
        }

        return $slug;
    }
}
