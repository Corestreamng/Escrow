<x-app-layout>
    <div class="py-12">
        <div class="max-w-7xl mx-auto sm:px-6 lg:px-8">
            <div class="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                <div class="p-6 bg-white border-b border-gray-200">
                    <h2 class="font-semibold text-xl text-gray-800 leading-tight mb-4">
                        {{ __('Two Factor Authentication') }}
                    </h2>

                    <div class="mb-4 text-sm text-gray-600">
                        {{ __('Please enter the authentication code that was sent to your email address.') }}
                    </div>

                    @if (session('status'))
                        <div class="mb-4 font-medium text-sm text-green-600">
                            {{ session('status') }}
                        </div>
                    @endif

                    <form method="POST" action="{{ route('two-factor.verify') }}">
                        @csrf

                        <div>
                            <x-input-label for="two_factor_code" :value="__('Authentication Code')" />
                            <x-text-input id="two_factor_code" class="block mt-1 w-full" type="text" name="two_factor_code" :value="old('two_factor_code')" required autofocus />
                            <x-input-error :messages="$errors->get('two_factor_code')" class="mt-2" />
                        </div>

                        <div class="flex items-center justify-between mt-4">
                            <form method="POST" action="{{ route('two-factor.resend') }}">
                                @csrf
                                <button type="submit" class="text-sm text-gray-600 hover:text-gray-900 underline">
                                    {{ __('Resend Code') }}
                                </button>
                            </form>

                            <x-primary-button>
                                {{ __('Verify') }}
                            </x-primary-button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    </div>
</x-app-layout>
