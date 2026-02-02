<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\Sale;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use App\Notifications\SaleInitiated;
use App\Notifications\ProductRated;
use App\Notifications\SaleStatusUpdated;
use Illuminate\Support\Facades\Notification;

class SaleController extends Controller
{
    use AuthorizesRequests;

    public function initiateSale(Product $product)
    {
        $buyer = Auth::user();

        // Check if there's already a pending sale for this product between buyer and seller
        $existingSale = Sale::where('buyer_id', $buyer->id)
            ->where('seller_id', $product->seller_id)
            ->where('product_id', $product->id)
            ->pending()
            ->first();

        if ($existingSale) {
            // Use existing sale for WhatsApp message instead of creating new one
            $analytics = $product->getAnalytics();
            $analytics->incrementWhatsappClicks(); // Only increment WhatsApp clicks, not buy clicks

            $message = $this->generateWhatsAppMessage($product, $existingSale);
            $whatsappUrl = "https://wa.me/+2347077435637?text=" . urlencode($message);

            return response()->json([
                'whatsapp_url' => $whatsappUrl,
                'success' => true,
                'message' => 'Continuing with your existing inquiry for this product.'
            ]);
        }

        // Create new sale only if none exists
        $sale = Sale::create([
            'buyer_id' => $buyer->id,
            'seller_id' => $product->seller_id,
            'product_id' => $product->id,
            'total_amount' => $product->price,
            'whatsapp_clicked_at' => now(),
        ]);

        // Send notifications to all relevant parties
        // Notify buyer
        $buyer->notify(new SaleInitiated($sale));

//        // Notify seller
//        $sale->seller->notify(new SaleInitiated($sale));

        // Notify admins
        $admins = \App\Models\User::role('admin')->get();
        Notification::send($admins, new SaleInitiated($sale));

        // Increment analytics for new sale
        $analytics = $product->getAnalytics();
        $analytics->incrementBuyClicks();
        $analytics->incrementWhatsappClicks();

        // Generate WhatsApp message
        $message = $this->generateWhatsAppMessage($product, $sale);
        $whatsappUrl = "https://wa.me/+2347077435637?text=" . urlencode($message);

        return response()->json([
            'whatsapp_url' => $whatsappUrl,
            'success' => true,
            'message' => 'New inquiry created successfully.'
        ]);
    }

    private function generateWhatsAppMessage(Product $product, Sale $sale): string
    {
        $productUrl = route('products.show', $product->id);

        return "Hi! I'm interested in purchasing this product:\n\n" .
            "📦 Product: {$product->title}\n" .
            "💰 Price: ₦" . number_format($product->price, 2) . "\n" .
            "🔗 Product Link: {$productUrl}\n" .
            "📋 Sale Reference: {$sale->reference_id}\n\n" .
            "Please let me know if it's still available. Thank you!";
    }

    // Seller Sales
    public function sellerSales()
    {
        $sales = Sale::with(['buyer.profile', 'product'])
            ->where('seller_id', Auth::id())
            ->orderBy('created_at', 'desc')
            ->paginate(15);

//        return Inertia::render('Seller/Sales/Index', [
//            'sales' => $sales,
//        ]);
//        redirect to the seller dashboard instead of sales index
        return redirect()->route('dashboard');
    }

    public function sellerSaleShow(Sale $sale)
    {
        $this->authorize('view', $sale);

        $sale->load(['buyer.profile', 'product', 'seller.profile']);

        return Inertia::render('Seller/Sales/Show', [
            'sale' => $sale,
        ]);
    }

public function updateSaleStatus(Request $request, Sale $sale)
{
    $this->authorize('update', $sale);

    $validated = $request->validate([
        'status' => 'required|in:completed,cancelled',
        'quantity' => 'nullable|integer|min:1',
        'seller_remarks' => 'nullable|string|max:500',
    ]);

    $previousStatus = $sale->status;
    $sale->update($validated);

    // Send notification about status update
    $sale->buyer->notify(new \App\Notifications\SaleStatusUpdated($sale, $previousStatus));

    // Notify admins
    $admins = \App\Models\User::role('admin')->get();
    Notification::send($admins, new \App\Notifications\SaleStatusUpdated($sale, $previousStatus));

    return redirect()->back()->with('success', 'Sale status updated successfully!');
}

    // Buyer Sales
    public function buyerSales()
    {
        $sales = Sale::with(['seller.profile', 'product'])
            ->where('buyer_id', Auth::id())
            ->orderBy('created_at', 'desc')
            ->paginate(15);

        return Inertia::render('Buyer/Sales/Index', [
            'sales' => $sales,
        ]);
    }

    public function buyerSaleShow(Sale $sale)
    {
        if ($sale->buyer_id !== Auth::id()) {
            abort(403);
        }

        $sale->load(['seller.profile', 'product', 'buyer.profile']);

        // Check if the user has already rated this sale
        $existingRating = null;
        if ($sale->status === 'completed') {
            $existingRating = \App\Models\SellerRating::where('sale_id', $sale->id)
                ->where('buyer_id', Auth::id())
                ->first();
        }

        return Inertia::render('Buyer/Sales/Show', [
            'sale' => $sale,
            'existingRating' => $existingRating,
        ]);
    }

    /**
     * Submit a rating for a seller after a completed sale.
     */
    public function submitRating(Request $request, Sale $sale)
    {
        // Ensure only the buyer can rate and only for completed sales
        if ($sale->buyer_id !== Auth::id()) {
            abort(403, 'You are not authorized to rate this sale.');
        }

        if ($sale->status !== 'completed') {
            abort(403, 'You can only rate completed sales.');
        }

        // Validate the input
        $validated = $request->validate([
            'rating' => 'required|integer|min:1|max:5',
            'comment' => 'nullable|string|max:500',
        ]);

        // Check if a rating already exists
        $existingRating = \App\Models\SellerRating::where('sale_id', $sale->id)
            ->where('buyer_id', Auth::id())
            ->first();

        $rating = null; // Define the rating variable

        if ($existingRating) {
            // Update existing rating
            $existingRating->update($validated);
            $rating = $existingRating; // Store the rating object
            $message = 'Rating updated successfully!';
        } else {
            // Create new rating
            $rating = \App\Models\SellerRating::create([
                'seller_id' => $sale->seller_id,
                'buyer_id' => Auth::id(),
                'sale_id' => $sale->id,
                'rating' => $validated['rating'],
                'comment' => $validated['comment'] ?? null,
            ]);
            $message = 'Thank you for rating the seller!';
        }

        // Send notification to seller
        $sale->seller->notify(new ProductRated($rating));

        // Notify admins
        $admins = \App\Models\User::role('admin')->get();
        Notification::send($admins, new ProductRated($rating));

        return redirect()->back()->with('success', $message);
    }
}
