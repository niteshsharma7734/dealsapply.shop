<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\Wishlist;
use App\Models\WishlistItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WishlistController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $wishlist = Wishlist::firstOrCreate(
            ['user_id' => $user->id, 'is_default' => true],
            ['name' => 'My Smart Wishlist']
        );

        $items = WishlistItem::query()
            ->with(['product.store', 'product.category'])
            ->where('wishlist_id', $wishlist->id)
            ->latest()
            ->get()
            ->map(function (WishlistItem $item) {
                $current = (float) ($item->product?->current_price ?? 0);
                $added = (float) $item->added_price;
                $item->setAttribute('price_difference', round($added - $current, 2));

                return $item;
            });

        return response()->json([
            'success' => true,
            'data' => [
                'wishlist' => $wishlist,
                'items' => $items,
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'product_id' => ['required', 'exists:products,id'],
            'notes' => ['nullable', 'string', 'max:255'],
        ]);

        $user = $request->user();
        $product = Product::findOrFail($data['product_id']);
        $wishlist = Wishlist::firstOrCreate(
            ['user_id' => $user->id, 'is_default' => true],
            ['name' => 'My Smart Wishlist']
        );

        $item = WishlistItem::updateOrCreate(
            [
                'wishlist_id' => $wishlist->id,
                'product_id' => $product->id,
            ],
            [
                'user_id' => $user->id,
                'added_price' => $product->current_price,
                'notes' => $data['notes'] ?? null,
            ]
        );

        return response()->json([
            'success' => true,
            'message' => 'Saved to your wishlist.',
            'data' => $item->load('product.store'),
        ], 201);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $user = $request->user();
        $item = WishlistItem::where('user_id', $user->id)
            ->where(function ($q) use ($id) {
                $q->where('id', $id)->orWhere('product_id', $id);
            })
            ->firstOrFail();

        $item->delete();

        return response()->json([
            'success' => true,
            'message' => 'Removed from wishlist.',
        ]);
    }
}
