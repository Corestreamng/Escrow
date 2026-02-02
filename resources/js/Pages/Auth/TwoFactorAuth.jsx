import { Head, useForm } from '@inertiajs/react';
    import GuestLayout from '@/Layouts/GuestLayout';
    import PrimaryButton from '@/Components/PrimaryButton';
    import TextInput from '@/Components/TextInput';
    import InputError from '@/Components/InputError';
    import InputLabel from '@/Components/InputLabel';
    import { useEffect } from 'react';

    export default function TwoFactorAuth({ status }) {
        const { data, setData, post, processing, errors, reset } = useForm({
            code: '',
        });

        // Reset form on component mount or when status changes
        useEffect(() => {
            if (status === 'verification-code-sent') {
                reset('code');
            }
        }, [status]);

        const submit = (e) => {
            e.preventDefault();
            post(route('two-factor.verify'));
        };

        const resendCode = (e) => {
            e.preventDefault();
            post(route('two-factor.resend'), {
                preserveScroll: true,
            });
        };

        return (
            <GuestLayout>
                <Head title="Two-Factor Authentication" />

                <div className="flex flex-col items-center">
                    <svg
                        className="w-16 h-16 text-gray-500 mb-4"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth="1.5"
                        stroke="currentColor"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.286zm0 13.036h.008v.008h-.008v-.008z"
                        />
                    </svg>

                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Two-Factor Authentication</h2>

                    <p className="mb-6 text-sm text-gray-600 text-center max-w-sm">
                        We've sent a verification code to your email address. Please enter the code below to continue.
                    </p>

                    {status === 'verification-code-sent' && (
                        <div className="mb-4 font-medium text-sm text-green-600 bg-green-100 p-3 rounded-md w-full text-center">
                            A new verification code has been sent to your email address.
                        </div>
                    )}

                    <form onSubmit={submit} className="w-full max-w-sm">
                        <div className="mb-4">
                            <InputLabel htmlFor="code" value="Verification Code" />
                            <TextInput
                                id="code"
                                name="code"
                                type="text"
                                className="mt-1 block w-full text-center text-xl tracking-wider"
                                value={data.code}
                                onChange={e => setData('code', e.target.value)}
                                maxLength="8"
                                required
                                autoFocus
                                autoComplete="off"
                                placeholder="Enter verification code"
                            />
                            <InputError message={errors.code} className="mt-2" />
                        </div>

                        <div className="flex flex-col items-center justify-center mt-4">
                            <PrimaryButton
                                className="w-full justify-center py-2 px-4"
                                disabled={processing}
                            >
                                {processing ? 'Verifying...' : 'Verify'}
                            </PrimaryButton>

                            <button
                                type="button"
                                className="mt-4 underline text-sm text-gray-600 hover:text-gray-900 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                onClick={resendCode}
                                disabled={processing}
                            >
                                Didn't receive the code? Resend
                            </button>
                        </div>
                    </form>
                </div>
            </GuestLayout>
        );
    }
