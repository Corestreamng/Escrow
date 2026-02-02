import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { Transition } from '@headlessui/react';
import { Link, useForm, usePage } from '@inertiajs/react';
import { useEffect } from 'react';

export default function UpdateProfileInformation({
    mustVerifyEmail,
    status,
    className = '',
}) {
    const user = usePage().props.auth.user;
    const userRoles = usePage().props.userRoles || [];
    const isSeller = userRoles.includes('seller');
    const isAdmin = userRoles.includes('admin');

    const { data, setData, patch, errors, processing, recentlySuccessful } =
        useForm({
            name: user.name,
            email: user.email,
            two_factor_enabled: usePage().props.twoFactorEnabled,
        });

    // Set 2FA to true by default for sellers and admins
    useEffect(() => {
        if ((isSeller || isAdmin) && data.two_factor_enabled === false) {
            setData('two_factor_enabled', true);
        }
    }, [isSeller, isAdmin]);

    const submit = (e) => {
        e.preventDefault();

        patch(route('profile.update'));
    };

    return (
        <section className={className}>
            <header>
                <h2 className="text-lg font-medium text-gray-900">
                    Profile Information
                </h2>

                <p className="mt-1 text-sm text-gray-600">
                    Update your account's profile information and email address.
                </p>
            </header>

            <form onSubmit={submit} className="mt-6 space-y-6">
                <div>
                    <InputLabel htmlFor="name" value="Name" />

                    <TextInput
                        id="name"
                        className="mt-1 block w-full"
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        required
                        isFocused
                        autoComplete="name"
                    />

                    <InputError className="mt-2" message={errors.name} />
                </div>

                <div>
                    <InputLabel htmlFor="email" value="Email" />

                    <TextInput
                        id="email"
                        type="email"
                        className="mt-1 block w-full"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        required
                        autoComplete="username"
                    />

                    <InputError className="mt-2" message={errors.email} />
                </div>

                {/* Two Factor Authentication Toggle */}
                <div className="mt-4">
                    <InputLabel htmlFor="two_factor_enabled" value="Two Factor Authentication" />

                    <div className="mt-2 flex items-center">
                        <label className="relative inline-flex cursor-pointer items-center">
                            <input
                                type="checkbox"
                                id="two_factor_enabled"
                                checked={data.two_factor_enabled}
                                onChange={(e) => setData('two_factor_enabled', e.target.checked)}
                                className="peer sr-only"
                                disabled={isSeller || isAdmin}
                            />
                            <div className={`h-6 w-11 rounded-full ${data.two_factor_enabled ? 'bg-blue-600' : 'bg-gray-200'}
                                            after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5
                                            after:rounded-full after:border after:border-gray-300 after:bg-white
                                            after:transition-all after:content-[''] peer-checked:after:translate-x-full
                                            peer-checked:after:border-white peer-focus:ring-4 peer-focus:ring-blue-300
                                            ${(isSeller || isAdmin) ? 'opacity-75' : ''}`}></div>
                            <span className="ml-3 text-sm font-medium text-gray-900">
                                {data.two_factor_enabled ? 'Enabled' : 'Disabled'}
                            </span>
                        </label>
                    </div>

                    {(isSeller || isAdmin) && (
                        <p className="mt-1 text-sm text-gray-500">
                            Two-factor authentication is required for {isSeller ? 'sellers' : 'admins'}.
                        </p>
                    )}

                    <p className="mt-1 text-sm text-gray-500">
                        When enabled, you'll be required to enter a secure, random token during authentication.
                        The token will be emailed to your email address.
                    </p>
                </div>

                {mustVerifyEmail && user.email_verified_at === null && (
                    <div>
                        <p className="mt-2 text-sm text-gray-800">
                            Your email address is unverified.
                            <Link
                                href={route('verification.send')}
                                method="post"
                                as="button"
                                className="rounded-md text-sm text-gray-600 underline hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                            >
                                Click here to re-send the verification email.
                            </Link>
                        </p>

                        {status === 'verification-link-sent' && (
                            <div className="mt-2 text-sm font-medium text-green-600">
                                A new verification link has been sent to your
                                email address.
                            </div>
                        )}
                    </div>
                )}

                <div className="flex items-center gap-4">
                    <PrimaryButton disabled={processing}>Save</PrimaryButton>

                    <Transition
                        show={recentlySuccessful}
                        enter="transition ease-in-out"
                        enterFrom="opacity-0"
                        leave="transition ease-in-out"
                        leaveTo="opacity-0"
                    >
                        <p className="text-sm text-gray-600">
                            Saved.
                        </p>
                    </Transition>
                </div>
            </form>
        </section>
    );
}
