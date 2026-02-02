<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Sale;
use Illuminate\Http\Request;
use App\Notifications\SaleStatusUpdated;
use Illuminate\Support\Facades\Notification;
use Inertia\Inertia;

class AdminSaleController extends Controller
{
    public function index(Request $request)
    {
        $query = Sale::with(['buyer.profile', 'seller.profile', 'product.category']);

        // Apply search filter
        if ($request->search) {
            $query->where(function($q) use ($request) {
                $q->where('reference_id', 'like', '%' . $request->search . '%')
                  ->orWhereHas('buyer', function($q) use ($request) {
                      $q->where('name', 'like', '%' . $request->search . '%')
                        ->orWhere('email', 'like', '%' . $request->search . '%');
                  })
                  ->orWhereHas('seller', function($q) use ($request) {
                      $q->where('name', 'like', '%' . $request->search . '%')
                        ->orWhere('email', 'like', '%' . $request->search . '%');
                  })
                  ->orWhereHas('product', function($q) use ($request) {
                      $q->where('title', 'like', '%' . $request->search . '%');
                  });
            });
        }

        // Apply status filter
        if ($request->status) {
            $query->where('status', $request->status);
        }

        // Apply date range filters
        if ($request->date_from) {
            $query->whereDate('created_at', '>=', $request->date_from);
        }

        if ($request->date_to) {
            $query->whereDate('created_at', '<=', $request->date_to);
        }

        $sales = $query->orderBy('created_at', 'desc')->paginate(20);

        // Calculate sales summary statistics
        $salesSummary = [
            'total_count' => Sale::count(),
            'completed_count' => Sale::where('status', 'completed')->count(),
            'total_revenue' => Sale::where('status', 'completed')->sum('total_amount'),
            'active_sellers_count' => \App\Models\User::role('seller')
                ->where('is_active', true)
                ->whereHas('sales', function($q) {
                    $q->where('status', 'completed');
                })
                ->count(),
        ];

        return Inertia::render('Admin/Sales/Index', [
            'sales' => $sales,
            'salesSummary' => $salesSummary,
            'filters' => $request->only(['search', 'status', 'date_from', 'date_to']),
        ]);
    }

    public function show(Sale $sale)
    {
        $sale->load(['buyer.profile', 'seller.profile', 'product']);

        return Inertia::render('Admin/Sales/Show', [
            'sale' => $sale,
        ]);
    }

public function update(Request $request, Sale $sale)
{
    $validated = $request->validate([
        'status' => 'required|in:pending,completed,cancelled',
        'admin_remarks' => 'nullable|string|max:1000',
    ]);

    $previousStatus = $sale->status;
    $sale->update($validated);

    // Send notifications to both buyer and seller
    $sale->buyer->notify(new \App\Notifications\SaleStatusUpdated($sale, $previousStatus));
    $sale->seller->notify(new \App\Notifications\SaleStatusUpdated($sale, $previousStatus));

    // Add debug logging
    \Log::info('SaleStatusUpdated notification sent to buyer: ' . $sale->buyer->email);
    \Log::info('SaleStatusUpdated notification sent to seller: ' . $sale->seller->email);

    return redirect()->back()->with('success', 'Sale updated successfully!');
}
}
