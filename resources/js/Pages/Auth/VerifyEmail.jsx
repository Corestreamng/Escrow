import PrimaryButton from '@/Components/PrimaryButton';
import GuestLayout from '@/Layouts/GuestLayout';
import {Head, Link, useForm} from '@inertiajs/react';

export default function VerifyEmail({status}) {
    const {post, processing} = useForm({});

    const submit = (e) => {
        e.preventDefault();
        post(route('verification.send'));
    };

    return (
        <GuestLayout>
            <Head title="Email Verification"/>

            <div className="w-full max-w-md mx-auto bg-white p-8 rounded-xl shadow-md">
                <div className="text-center mb-6">
                    <h1 className="text-2xl font-bold text-gray-800">Verify Your Email</h1>
                    <div className="mt-2 h-1 w-16 bg-indigo-600 mx-auto rounded"></div>
                </div>

                <div className="mb-6 text-gray-600 leading-relaxed">
                    Thanks for signing up! Before getting started, please verify
                    your email address by clicking on the link we just emailed to
                    you.
                </div>

                {status === 'verification-link-sent' && (
                    <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-md">
                        <p className="text-sm text-green-700">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 inline mr-1" viewBox="0 0 20 20"
                                 fill="currentColor">
                                <path fillRule="evenodd"
                                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                      clipRule="evenodd"/>
                            </svg>
                            A new verification link has been sent to your email address.
                        </p>
                    </div>
                )}

                <div className="mb-4 text-sm text-gray-500">
                    If you didn't receive the email, we'll gladly send you another.
                </div>

                <form onSubmit={submit}>
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        <PrimaryButton
                            disabled={processing}
                            className="w-full sm:w-auto justify-center"
                        >
                            {processing ? 'Sending...' : 'Resend Verification Email'}
                        </PrimaryButton>

                        <Link
                            href={route('logout')}
                            method="post"
                            as="button"
                            className="text-sm text-gray-600 hover:text-indigo-600 transition-colors"
                        >
                            Log Out
                        </Link>
                    </div>
                </form>
            </div>
        </GuestLayout>
    );
}
