<?php

namespace App\Notifications;

use App\Models\Product;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class PriceDropAlertNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public readonly Product $product,
        public readonly float $triggeredPrice,
        public readonly ?float $previousPrice = null,
    ) {}

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $frontendUrl = rtrim(config('app.frontend_url', env('FRONTEND_URL', 'http://localhost:5173')), '/');
        $productUrl = $frontendUrl.'/product/'.$this->product->slug;

        $mail = (new MailMessage)
            ->subject("Price Drop Alert: {$this->product->title} is now ₹".number_format($this->triggeredPrice))
            ->greeting("Hi {$notifiable->name},")
            ->line("Great news! {$this->product->title} reached ₹".number_format($this->triggeredPrice).'.');

        if ($this->previousPrice && $this->previousPrice > $this->triggeredPrice) {
            $saved = $this->previousPrice - $this->triggeredPrice;
            $mail->line('That is a drop of ₹'.number_format($saved).' from ₹'.number_format($this->previousPrice).'.');
        }

        return $mail
            ->action('View Price History & Deal', $productUrl)
            ->line('You are receiving this email because you enabled a SmartShop price alert.');
    }
}
