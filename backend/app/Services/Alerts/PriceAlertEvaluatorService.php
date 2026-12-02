<?php

namespace App\Services\Alerts;

use App\Jobs\DispatchPriceAlertNotificationJob;
use App\Models\AppNotification;
use App\Models\PriceAlert;
use App\Models\PriceAlertLog;
use App\Models\Product;
use Illuminate\Support\Facades\DB;

class PriceAlertEvaluatorService
{
    public function evaluateProduct(Product $product, ?float $previousPrice = null): int
    {
        $triggeredCount = 0;

        $alerts = PriceAlert::query()
            ->with('user')
            ->where('product_id', $product->id)
            ->where('is_active', true)
            ->get();

        foreach ($alerts as $alert) {
            if (! $this->shouldTrigger($alert, $product, $previousPrice)) {
                continue;
            }

            $idempotencyKey = sprintf(
                'alert:%d:price:%s:date:%s',
                $alert->id,
                number_format((float) $product->current_price, 2, '.', ''),
                now()->toDateString()
            );

            $created = DB::transaction(function () use ($alert, $product, $previousPrice, $idempotencyKey) {
                if (PriceAlertLog::where('idempotency_key', $idempotencyKey)->exists()) {
                    return null;
                }

                $log = PriceAlertLog::create([
                    'price_alert_id' => $alert->id,
                    'user_id' => $alert->user_id,
                    'product_id' => $product->id,
                    'triggered_price' => $product->current_price,
                    'previous_price' => $previousPrice,
                    'channel' => $alert->notify_email ? 'email+in_app' : 'in_app',
                    'status' => 'sent',
                    'idempotency_key' => $idempotencyKey,
                    'sent_at' => now(),
                ]);

                AppNotification::create([
                    'user_id' => $alert->user_id,
                    'type' => 'price_alert',
                    'title' => "Price Alert Triggered: {$product->title}",
                    'message' => sprintf(
                        '%s is now ₹%s (your target: ₹%s).',
                        $product->title,
                        number_format((float) $product->current_price),
                        number_format((float) $alert->target_price)
                    ),
                    'action_url' => '/product/'.$product->slug,
                    'data' => [
                        'product_id' => $product->id,
                        'triggered_price' => $product->current_price,
                        'target_price' => $alert->target_price,
                    ],
                ]);

                $alert->forceFill([
                    'last_triggered_at' => now(),
                    'trigger_count' => $alert->trigger_count + 1,
                ])->save();

                return $log;
            });

            if ($created) {
                $triggeredCount++;
                DispatchPriceAlertNotificationJob::dispatch($created->id);
            }
        }

        return $triggeredCount;
    }

    private function shouldTrigger(PriceAlert $alert, Product $product, ?float $previousPrice): bool
    {
        if (! $product->in_stock) {
            return false;
        }

        if ((float) $product->current_price <= (float) $alert->target_price) {
            return true;
        }

        if ($alert->drop_percentage_threshold && $previousPrice && $previousPrice > $product->current_price) {
            $dropPct = (($previousPrice - $product->current_price) / $previousPrice) * 100;

            return $dropPct >= $alert->drop_percentage_threshold;
        }

        return false;
    }
}
