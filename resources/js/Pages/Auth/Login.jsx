import { useState } from 'react';
        import { Head, Link, useForm } from '@inertiajs/react';
        import InputError from '@/Components/InputError';
        import TextInput from '@/Components/TextInput';
        import PrimaryButton from '@/Components/PrimaryButton';
        import GuestLayout from '@/Layouts/GuestLayout';

        export default function Login({ status, canResetPassword }) {
            const { data, setData, post, processing, errors, reset } = useForm({
                email: '',
                password: '',
                remember: false,
            });

            const [showPassword, setShowPassword] = useState(false);

            const submit = (e) => {
                e.preventDefault();
                post(route('login'), {
                    onFinish: () => reset('password'),
                });
            };

            return (
                <GuestLayout>
                    <Head title="Log in | EscrowTrustly" />

                    <div className="w-full max-w-md">
                        <div className="text-center mb-10">
                            <h1 className="text-3xl font-bold text-emerald-900">Welcome back</h1>
                            <p className="text-gray-600 mt-2">Secure transactions start here</p>
                        </div>

                        {status && (
                            <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-700">
                                {status}
                            </div>
                        )}

                        <form onSubmit={submit} className="space-y-6">
                            <div>
                                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                                    Email address
                                </label>
                                <TextInput
                                    id="email"
                                    type="email"
                                    name="email"
                                    value={data.email}
                                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                                    autoComplete="username"
                                    isFocused={true}
                                    onChange={(e) => setData('email', e.target.value)}
                                    placeholder="your@email.com"
                                />
                                <InputError message={errors.email} className="mt-1" />
                            </div>

                            <div>
                                <div className="flex items-center justify-between mb-1">
                                    <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                                        Password
                                    </label>
                                    {canResetPassword && (
                                        <Link
                                            href={route('password.request')}
                                            className="text-sm text-blue-600 hover:text-blue-800"
                                        >
                                            Forgot password?
                                        </Link>
                                    )}
                                </div>
                                <div className="relative">
                                    <TextInput
                                        id="password"
                                        type={showPassword ? 'text' : 'password'}
                                        name="password"
                                        value={data.password}
                                        className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                                        autoComplete="current-password"
                                        onChange={(e) => setData('password', e.target.value)}
                                        placeholder="••••••••"
                                    />
                                    <button
                                        type="button"
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500"
                                        onClick={() => setShowPassword(!showPassword)}
                                    >
                                        {showPassword ? 'Hide' : 'Show'}
                                    </button>
                                </div>
                                <InputError message={errors.password} className="mt-1" />
                            </div>

                            <div className="flex items-center">
                                <input
                                    id="remember"
                                    name="remember"
                                    type="checkbox"
                                    checked={data.remember}
                                    onChange={(e) => setData('remember', e.target.checked)}
                                    className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                />
                                <label htmlFor="remember" className="ml-2 block text-sm text-gray-700">
                                    Keep me signed in
                                </label>
                            </div>

                            <div>
                                <PrimaryButton
                                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg"
                                    disabled={processing}
                                >
                                    {processing ? 'Signing in...' : 'Sign in'}
                                </PrimaryButton>
                            </div>
                        </form>

                        <p className="mt-6 text-center text-gray-600">
                            Don't have an account?{' '}
                            <Link href={route('register')} className="font-medium text-emerald-600 hover:text-emerald-800">
                                Create account
                            </Link>
                        </p>
                    </div>
                </GuestLayout>
            );
        }
