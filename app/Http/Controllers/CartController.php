<?php

namespace App\Http\Controllers;

use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Product;
use Illuminate\Http\Request;

class CartController extends Controller
{
    public function index(Request $request)
    {
        $cart = Cart::with(['items.product.category'])
            ->firstOrCreate(['user_id' => $request->user()->id]);
        return response()->json(['cart' => $cart]);
    }

    public function add(Request $request)
    {
        $request->validate([
            'product_id' => 'required|exists:products,id',
            'quantity'   => 'sometimes|integer|min:1|max:99',
        ]);

        $product = Product::findOrFail($request->product_id);

        if ($product->stock < ($request->quantity ?? 1)) {
            return response()->json(['message' => 'Insufficient stock'], 422);
        }

        $cart = Cart::firstOrCreate(['user_id' => $request->user()->id]);

        $item = CartItem::where('cart_id', $cart->id)
            ->where('product_id', $request->product_id)
            ->first();

        if ($item) {
            $newQty = $item->quantity + ($request->quantity ?? 1);
            if ($newQty > $product->stock) {
                return response()->json(['message' => 'Exceeds available stock'], 422);
            }
            $item->update(['quantity' => $newQty]);
        } else {
            CartItem::create([
                'cart_id'    => $cart->id,
                'product_id' => $request->product_id,
                'quantity'   => $request->quantity ?? 1,
            ]);
        }

        return response()->json(['message' => 'Added to cart', 'cart' => $cart->load('items.product')]);
    }

    public function update(Request $request, $itemId)
    {
        $request->validate(['quantity' => 'required|integer|min:1|max:99']);

        $cart = Cart::firstOrCreate(['user_id' => $request->user()->id]);
        $item = CartItem::where('id', $itemId)->where('cart_id', $cart->id)->firstOrFail();
        $item->update(['quantity' => $request->quantity]);

        return response()->json(['message' => 'Cart updated', 'cart' => $cart->load('items.product')]);
    }

    public function remove(Request $request, $itemId)
    {
        $cart = Cart::where('user_id', $request->user()->id)->firstOrFail();
        CartItem::where('id', $itemId)->where('cart_id', $cart->id)->delete();
        return response()->json(['message' => 'Item removed', 'cart' => $cart->load('items.product')]);
    }

    public function clear(Request $request)
    {
        $cart = Cart::where('user_id', $request->user()->id)->first();
        if ($cart) {
            $cart->items()->delete();
        }
        return response()->json(['message' => 'Cart cleared']);
    }
}
