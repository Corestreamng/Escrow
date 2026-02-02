@component('mail::message')
# Welcome to {{ config('app.name') }}!

Hi {{ $user->name }},

@if($isSeller)
   Thank you for joining our platform as a seller! We're excited to have your business on board.

   ## What Happens Next

   Your seller account is now under review by our team. You'll receive an email notification once your account has been
   approved, which typically takes 24 hours.

   ## While You Wait

   - You can log in to your account and familiarize yourself with the dashboard
   - Browse through the marketplace to see what other sellers are offering
   - Review our seller guidelines below

   ## Important Seller Guidelines
   - Each seller dashboard is restricted to one business
   - You can list up to three products per business
   - All products must be properly categorized
   - Two-factor authentication is enabled for your account's security

   @component('mail::button', ['url' => route('dashboard')])
   Go to Dashboard
   @endcomponent

@else
Thank you for joining our platform. We're excited to have you on board!

## How Our Platform Works
1. **Browse Products**: Explore products by category and subcategory
2. **Order Process**: When you click on an item to order, you'll be redirected to the seller's WhatsApp
3. **Payment**: Complete your payment through the Escrowtrustly Payment Method


@endif

If you have any questions or need assistance, feel free to contact our support team.

Thanks,<br>
{{ config('app.name') }}
@endcomponent
