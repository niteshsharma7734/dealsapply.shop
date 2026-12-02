<?php

namespace App\Jobs;

use App\Models\PriceAlertLog;
use App\Notifications\PriceDropAlertNotification;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

class DispatchPriceAlertNotificationJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    public array $backoff = [30, 120, 300];

    public function __construct(public readonly int $alertLogId) {}

    public function handle(): void
    {
        $log = PriceAlertLog::with(['alert', 'user', 'product'])->find($this->alertLogId);
        if (! $log || ! $log->user || ! $log->product || ! $log->alert) {
            return;
        }

        try {
            if ($log->alert->notify_email && $log->user->email && config('mail.default') !== null) {
                $log->user->notify(new PriceDropAlertNotification(
                    $log->product,
                    (float) $log->triggered_price,
                    $log->previous_price ? (float) $log->previous_price : null,
                ));
            }

            if ($log->alert->notify_push && $log->user->fcm_token && config('services.fcm.server_key')) {
                Http::timeout(5)
                    ->withHeaders([
                        'Authorization' => 'key='.config('services.fcm.server_key'),
                        'Content-Type' => 'application/json',
                    ])
                    ->post('https://fcm.googleapis.com/fcm/send', [
                        'to' => $log->user->fcm_token,
                        'notification' => [
                            'title' => "Price Drop: {$log->product->title}",
                            'body' => 'Now ₹'.number_format((float) $log->triggered_price),
                        ],
                    ]);
            }

            $log->forceFill([
                'status' => 'sent',
                'sent_at' => now(),
                'error_message' => null,
            ])->save();
        } catch (Throwable $e) {
            Log::warning('Alert notification dispatch warning', [
                'alert_log_id' => $log->id,
                'error' => $e->getMessage(),
            ]);

            $log->forceFill([
                'status' => 'failed',
                'error_message' => $e->getMessage(),
            ])->save();

            throw $e;
        }
    }
}
