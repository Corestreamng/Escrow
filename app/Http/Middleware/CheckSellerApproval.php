<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckSellerApproval
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        // Only check for users with seller role (exclude admins)
        if ($user && $user->hasRole('seller') && !$user->hasRole('admin')) {
            // Check if seller is approved
            if (!$user->profile || !$user->profile->is_approved) {
                return redirect()->route('dashboard')
                    ->with('warning', 'Your seller account is pending approval. You will be notified when your account is approved.');
            }
        }

        return $next($request);
    }
}