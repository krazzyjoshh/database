<?php

namespace App\Http\Controllers;

use App\Models\Cart;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\OrderTracking;
use App\Models\User;
use App\Models\UserNotification;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        $orders = Order::with('items')
            ->where('user_id', $request->user()->id)
            ->orderBy('created_at', 'desc')
            ->paginate(10);
        return response()->json($orders);
    }

    public function store(Request $request)
    {
        $request->validate([
            'payment_method'   => 'required|in:cod,gcash,card',
            'shipping_name'    => 'required|string',
            'shipping_phone'   => 'required|string',
            'shipping_address' => 'required|string',
            'shipping_city'    => 'required|string',
            'shipping_province'=> 'required|string',
            'notes'            => 'nullable|string',
        ]);

        $cart = Cart::with('items.product')
            ->where('user_id', $request->user()->id)
            ->first();

        if (!$cart || $cart->items->isEmpty()) {
            return response()->json(['message' => 'Cart is empty'], 422);
        }

        $subtotal = $cart->items->sum(fn($item) => $item->product->price * $item->quantity);
        $shippingFee = $subtotal >= 2000 ? 0 : 99;
        $total = $subtotal + $shippingFee;

        $order = Order::create([
            'user_id'          => $request->user()->id,
            'order_number'     => 'MZ-' . strtoupper(Str::random(8)),
            'status'           => 'pending',
            'payment_method'   => $request->payment_method,
            'payment_status'   => 'pending',
            'subtotal'         => $subtotal,
            'shipping_fee'     => $shippingFee,
            'total'            => $total,
            'shipping_name'    => $request->shipping_name,
            'shipping_phone'   => $request->shipping_phone,
            'shipping_address' => $request->shipping_address,
            'shipping_city'    => $request->shipping_city,
            'shipping_province'=> $request->shipping_province,
            'notes'            => $request->notes,
        ]);

        foreach ($cart->items as $item) {
            OrderItem::create([
                'order_id'     => $order->id,
                'product_id'   => $item->product_id,
                'product_name' => $item->product->name,
                'price'        => $item->product->price,
                'quantity'     => $item->quantity,
                'thumbnail'    => $item->product->thumbnail,
            ]);
            // decrease stock
            $item->product->decrement('stock', $item->quantity);
        }

        // Initial tracking
        OrderTracking::create([
            'order_id'    => $order->id,
            'status'      => 'pending',
            'description' => 'Order placed successfully and awaiting confirmation.',
            'occurred_at' => now(),
        ]);

        // Notification
        UserNotification::create([
            'user_id' => $request->user()->id,
            'title'   => 'Order Placed! 🎉',
            'message' => "Your order #{$order->order_number} has been placed. Total: ₱" . number_format($total, 2),
            'type'    => 'order',
            'link'    => "/orders/{$order->order_number}",
        ]);

        User::where('type', 'admin')->get()->each(function (User $admin) use ($order, $total) {
            UserNotification::create([
                'user_id' => $admin->id,
                'title'   => 'New Customer Order',
                'message' => "Order #{$order->order_number} was placed. Total: â‚±" . number_format($total, 2),
                'type'    => 'order',
                'link'    => "/admin/orders?search={$order->order_number}",
            ]);
        });

        // Clear cart
        $cart->items()->delete();

        return response()->json(['message' => 'Order placed', 'order' => $order->load('items')], 201);
    }

    public function show(Request $request, $orderNumber)
    {
        $order = Order::with(['items', 'tracking'])
            ->where('user_id', $request->user()->id)
            ->where('order_number', $orderNumber)
            ->firstOrFail();
        return response()->json(['order' => $order]);
    }

    public function cancel(Request $request, $orderNumber)
    {
        $order = Order::where('user_id', $request->user()->id)
            ->where('order_number', $orderNumber)
            ->firstOrFail();

        if (!in_array($order->status, ['pending', 'confirmed'])) {
            return response()->json(['message' => 'Order cannot be cancelled at this stage'], 422);
        }

        $order->update(['status' => 'cancelled']);

        OrderTracking::create([
            'order_id'    => $order->id,
            'status'      => 'cancelled',
            'description' => 'Order has been cancelled by the customer.',
            'occurred_at' => now(),
        ]);

        UserNotification::create([
            'user_id' => $request->user()->id,
            'title'   => 'Order Cancelled',
            'message' => "Your order #{$order->order_number} has been cancelled.",
            'type'    => 'warning',
            'link'    => "/orders/{$order->order_number}",
        ]);

        return response()->json(['message' => 'Order cancelled', 'order' => $order->fresh('tracking')]);
    }
}
