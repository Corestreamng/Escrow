<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class TwoFactorController extends Controller
{
    /**
     * Show the two-factor authentication form.
     *
     * @return \Inertia\Response|\Illuminate\Http\RedirectResponse
     */
    public function show()
    {
        // Check if 2FA user ID exists in session
        if (!session()->has('2fa_user_id')) {
            Log::warning('2FA verification attempted without user ID in session');
            return redirect()->route('login');
        }

        $userId = session('2fa_user_id');
        $user = User::find($userId);

        if (!$user || !$user->two_factor_enabled) {
            Log::warning('2FA verification attempted for user without 2FA enabled', [
                'user_id' => $userId,
                'exists' => $user ? true : false,
                '2fa_enabled' => $user ? $user->two_factor_enabled : false
            ]);
            session()->forget('2fa_user_id');
            return redirect()->route('login');
        }

        if (!$user->two_factor_code) {
            $user->generateTwoFactorCode();
            $user->sendTwoFactorCode();
            Log::info('2FA code generated and sent', ['user_id' => $userId]);
        }

        return Inertia::render('Auth/TwoFactorAuth', [
            'status' => session('status'),
        ]);
    }

    /**
     * Verify the two-factor authentication code.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\RedirectResponse
     */
    public function verify(Request $request)
    {
        $request->validate([
            'code' => 'required|string',
        ]);

        if (!session()->has('2fa_user_id')) {
            Log::warning('2FA code verification attempted without user ID in session');
            return redirect()->route('login');
        }

        $userId = session('2fa_user_id');
        $user = User::find($userId);

        if (!$user) {
            Log::warning('2FA code verification attempted for non-existent user', [
                'user_id' => $userId
            ]);
            session()->forget('2fa_user_id');
            return redirect()->route('login');
        }

        if ($user->isTwoFactorCodeValid($request->code)) {
            // Reset the code
            $user->resetTwoFactorCode();

            // Log the user in
            Auth::login($user);
            session()->forget('2fa_user_id');
            Log::info('User successfully authenticated with 2FA', ['user_id' => $userId]);

            // Redirect to dashboard
            return redirect()->intended(route('dashboard'));
        }

        Log::warning('Invalid 2FA code provided', ['user_id' => $userId]);
        return back()->withErrors([
            'code' => 'The verification code you entered is invalid.',
        ]);
    }

    /**
     * Resend the two-factor authentication code.
     *
     * @return \Illuminate\Http\RedirectResponse
     */
    public function resend()
    {
        if (!session()->has('2fa_user_id')) {
            Log::warning('2FA code resend attempted without user ID in session');
            return redirect()->route('login');
        }

        $userId = session('2fa_user_id');
        $user = User::find($userId);

        if (!$user) {
            Log::warning('2FA code resend attempted for non-existent user', [
                'user_id' => $userId
            ]);
            session()->forget('2fa_user_id');
            return redirect()->route('login');
        }

        // Generate new 2FA code and send it
        $user->generateTwoFactorCode();
        $user->sendTwoFactorCode();
        Log::info('2FA code regenerated and resent', ['user_id' => $userId]);

        return back()->with('status', 'A new verification code has been sent to your email.');
    }

    /**
     * Toggle two-factor authentication for the authenticated user.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\RedirectResponse
     */
    public function toggle(Request $request)
    {
        $user = Auth::user();

        // Prevent sellers and admins from disabling 2FA
        if (($user->hasRole('seller') || $user->hasRole('admin')) && $user->two_factor_enabled && $request->has('disable')) {
            return back()->with('error', 'Two-factor authentication cannot be disabled for sellers and administrators.');
        }

        $user->two_factor_enabled = !$user->two_factor_enabled;
        $user->save();

        Log::info('User toggled 2FA', [
            'user_id' => $user->id,
            'enabled' => $user->two_factor_enabled
        ]);

        return back()->with('success', $user->two_factor_enabled ?
            'Two-factor authentication has been enabled.' :
            'Two-factor authentication has been disabled.');
    }
}
