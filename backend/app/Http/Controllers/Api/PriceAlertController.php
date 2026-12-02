<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PriceAlert;
use App\Models\PriceAlertLog;
use App\Models\Product;
use App\Services\Alerts\PriceAlertEvaluatorService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PriceAlertController extends Controller
{
    public function __construct(private readonly PriceAlertEvaluatorService $evaluator) {}

    public function index(Request $request): JsonResponse
    {
        $alerts = PriceAlert::query()
            ->with(['product.store', 'logs' => fn ($q) => $q->latest()->limit(5)])
            ->where('user_id', $request->user()->id)
            ->latest()
            ->get();

        $history = PriceAlertLog::query()
            ->with('product.store')
            ->where('user_id', $request->user()->id)
            ->latest()
            ->limit(25)
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'alerts' => $alerts,
                'history' => $history,
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'product_id' => ['required', 'exists:products,id'],
            'target_price' => ['required', 'numeric', 'min:1'],
            'drop_percentage_threshold' => ['nullable', 'integer', 'min:1', 'max:95'],
            'notify_email' => ['boolean'],
            'notify_push' => ['boolean'],
        ]);

        $product = Product::findOrFail($data['product_id']);
        $alert = PriceAlert::updateOrCreate(
            [
                'user_id' => $request->user()->id,
                'product_id' => $product->id,
            ],
            [
                'target_price' => $data['target_price'],
                'drop_percentage_threshold' => $data['drop_percentage_threshold'] ?? null,
                'notify_email' => $data['notify_email'] ?? true,
                'notify_push' => $data['notify_push'] ?? true,
                'is_active' => true,
            ]
        );

        $this->evaluator->evaluateProduct($product);

        return response()->json([
            'success' => true,
            'message' => 'Price alert saved! We will notify you when the target price is met.',
            'data' => $alert->fresh('product.store'),
        ], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $alert = PriceAlert::where('user_id', $request->user()->id)->findOrFail($id);

        $data = $request->validate([
            'target_price' => ['sometimes', 'numeric', 'min:1'],
            'drop_percentage_threshold' => ['nullable', 'integer', 'min:1', 'max:95'],
            'notify_email' => ['sometimes', 'boolean'],
            'notify_push' => ['sometimes', 'boolean'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $alert->update($data);

        return response()->json([
            'success' => true,
            'message' => 'Price alert updated.',
            'data' => $alert->fresh('product.store'),
        ]);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $alert = PriceAlert::where('user_id', $request->user()->id)->findOrFail($id);
        $alert->delete();

        return response()->json([
            'success' => true,
            'message' => 'Price alert deleted.',
        ]);
    }
}
