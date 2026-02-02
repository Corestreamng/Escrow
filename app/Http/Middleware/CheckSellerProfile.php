<?php

            namespace App\Http\Middleware;

            use Closure;
            use Illuminate\Http\Request;
            use Symfony\Component\HttpFoundation\Response;

            class CheckSellerProfile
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
                        // Check if seller has completed their profile
                        if (!$user->profile || !$user->profile->business_name) {
                            return redirect()->route('seller.profile.create')
                                ->with('warning', 'Please complete your seller profile to access your dashboard.');
                        }
                    }

                    return $next($request);
                }
            }
