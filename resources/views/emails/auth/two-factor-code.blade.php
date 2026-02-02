@component('mail::message')
# Two Factor Authentication Code

Your two-factor authentication code is:

@component('mail::panel')
{{ $code }}
@endcomponent

This code will expire in 10 minutes.

Thanks,<br>
{{ config('app.name') }}
@endcomponent
