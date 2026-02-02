import { useState, useEffect } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import InputError from '@/Components/InputError';
import TextInput from '@/Components/TextInput';
import PrimaryButton from '@/Components/PrimaryButton';
import GuestLayout from '@/Layouts/GuestLayout';

export default function Register({ categories = [], subcategories = [] }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        phone: '',
        password: '',
        password_confirmation: '',
        account_type: 'user',

        // Seller-specific fields
        business_name: '',
        business_description: '',
        products_sold: '',
        category_id: '',
        subcategory_id: '',
        whatsapp_number: '',
        address: '',
        city: '',
        state: '',
        postal_code: '',
    });

    const [showPassword, setShowPassword] = useState(false);
    const [isSellerForm, setIsSellerForm] = useState(false);
    const [availableSubcategories, setAvailableSubcategories] = useState([]);

    useEffect(() => {
        setIsSellerForm(data.account_type === 'seller');
    }, [data.account_type]);

    // Filter subcategories based on selected category
    useEffect(() => {
        if (data.category_id) {
            const filtered = subcategories.filter(sub =>
                sub.category_id && sub.category_id.toString() === data.category_id.toString()
            );
            setAvailableSubcategories(filtered);

            // Reset subcategory if it doesn't belong to the new category
            if (data.subcategory_id && !filtered.some(sub => sub.id && sub.id.toString() === data.subcategory_id.toString())) {
                setData('subcategory_id', '');
            }
        } else {
            setAvailableSubcategories([]);
            setData('subcategory_id', '');
        }
    }, [data.category_id, subcategories]);

    const submit = (e) => {
        e.preventDefault();
        post(route('register'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <GuestLayout>
            <Head title="Create Account" />

            <div className="min-h-screen flex flex-col justify-center py-12 sm:px-6 lg:px-8">
                <div className="sm:mx-auto sm:w-full sm:max-w-md">
                    <div className="flex justify-center">
                        <div className="flex items-center">
                            <div className="w-10 h-10 bg-emerald-600 rounded-lg flex items-center justify-center">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <span className="ml-3 text-xl font-bold text-gray-900">EscrowTrustly</span>
                        </div>
                    </div>
                    <h2 className="mt-6 text-center text-2xl font-bold text-gray-900">
                        Create your account
                    </h2>
                    <p className="mt-2 text-center text-sm text-gray-600">
                        Or{' '}
                        <Link
                            href={route('login')}
                            className="font-medium text-emerald-600 hover:text-emerald-500"
                        >
                            sign in to your existing account
                        </Link>
                    </p>
                </div>

                <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-4xl">
                    <div className="bg-white py-8 px-4 shadow-sm sm:rounded-lg sm:px-10">
                        <form className="space-y-6" onSubmit={submit}>
                            {/* Account Type */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700">
                                    Account Type
                                </label>
                                <div className="mt-1 grid grid-cols-2 gap-3">
                                    <label className={`relative flex cursor-pointer rounded-lg border p-4 focus:outline-none ${data.account_type === 'user'
                                        ? 'border-emerald-600 bg-emerald-50'
                                        : 'border-gray-300'
                                        }`}>
                                        <input
                                            type="radio"
                                            name="account_type"
                                            value="user"
                                            checked={data.account_type === 'user'}
                                            onChange={(e) => setData('account_type', e.target.value)}
                                            className="sr-only"
                                        />
                                        <div className="flex w-full">
                                            <div className="flex flex-col">
                                                <span className="block text-sm font-medium text-gray-900">
                                                    Buyer
                                                </span>
                                                <span className="block text-sm text-gray-500">
                                                    I want to buy products
                                                </span>
                                            </div>
                                        </div>
                                    </label>

                                    <label className={`relative flex cursor-pointer rounded-lg border p-4 focus:outline-none ${data.account_type === 'seller'
                                        ? 'border-emerald-600 bg-emerald-50'
                                        : 'border-gray-300'
                                        }`}>
                                        <input
                                            type="radio"
                                            name="account_type"
                                            value="seller"
                                            checked={data.account_type === 'seller'}
                                            onChange={(e) => setData('account_type', e.target.value)}
                                            className="sr-only"
                                        />
                                        <div className="flex w-full">
                                            <div className="flex flex-col">
                                                <span className="block text-sm font-medium text-gray-900">
                                                    Seller
                                                </span>
                                                <span className="block text-sm text-gray-500">
                                                    I want to sell products
                                                </span>
                                            </div>
                                        </div>
                                    </label>
                                </div>
                                <InputError message={errors.account_type} className="mt-2" />
                            </div>

                            {/* Basic Information */}
                            <div className="space-y-6">
                                <h3 className="text-lg font-medium text-gray-900">Personal Information</h3>

                                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                                    <div>
                                        <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                                            Full Name
                                        </label>
                                        <div className="mt-1">
                                            <TextInput
                                                id="name"
                                                name="name"
                                                type="text"
                                                autoComplete="name"
                                                required
                                                className="w-full"
                                                value={data.name}
                                                onChange={(e) => setData('name', e.target.value)}
                                            />
                                        </div>
                                        <InputError message={errors.name} className="mt-2" />
                                    </div>

                                    <div>
                                        <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                                            Phone Number
                                        </label>
                                        <div className="mt-1">
                                            <TextInput
                                                id="phone"
                                                name="phone"
                                                type="tel"
                                                autoComplete="tel"
                                                required
                                                className="w-full"
                                                value={data.phone}
                                                onChange={(e) => setData('phone', e.target.value)}
                                            />
                                        </div>
                                        <InputError message={errors.phone} className="mt-2" />
                                    </div>
                                </div>

                                <div>
                                    <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                                        Email Address
                                    </label>
                                    <div className="mt-1">
                                        <TextInput
                                            id="email"
                                            name="email"
                                            type="email"
                                            autoComplete="email"
                                            required
                                            className="w-full"
                                            value={data.email}
                                            onChange={(e) => setData('email', e.target.value)}
                                        />
                                    </div>
                                    <InputError message={errors.email} className="mt-2" />
                                </div>

                                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                                    <div>
                                        <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                                            Password
                                        </label>
                                        <div className="mt-1 relative">
                                            <TextInput
                                                id="password"
                                                name="password"
                                                type={showPassword ? 'text' : 'password'}
                                                autoComplete="new-password"
                                                required
                                                className="w-full pr-10"
                                                value={data.password}
                                                onChange={(e) => setData('password', e.target.value)}
                                            />
                                            <button
                                                type="button"
                                                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                                onClick={() => setShowPassword(!showPassword)}
                                            >
                                                <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    {showPassword ? (
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                                                    ) : (
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                    )}
                                                </svg>
                                            </button>
                                        </div>
                                        <InputError message={errors.password} className="mt-2" />
                                    </div>

                                    <div>
                                        <label htmlFor="password_confirmation" className="block text-sm font-medium text-gray-700">
                                            Confirm Password
                                        </label>
                                        <div className="mt-1">
                                            <TextInput
                                                id="password_confirmation"
                                                name="password_confirmation"
                                                type={showPassword ? 'text' : 'password'}
                                                autoComplete="new-password"
                                                required
                                                className="w-full"
                                                value={data.password_confirmation}
                                                onChange={(e) => setData('password_confirmation', e.target.value)}
                                            />
                                        </div>
                                        <InputError message={errors.password_confirmation} className="mt-2" />
                                    </div>
                                </div>
                            </div>

                            {/* Seller-specific fields */}
                            {isSellerForm && (
                                <div className="border-t border-gray-200 pt-6 space-y-6">
                                    <h3 className="text-lg font-medium text-gray-900">Business Information</h3>

                                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                                        <div>
                                            <label htmlFor="business_name" className="block text-sm font-medium text-gray-700">
                                                Business Name
                                            </label>
                                            <div className="mt-1">
                                                <TextInput
                                                    id="business_name"
                                                    name="business_name"
                                                    type="text"
                                                    required
                                                    className="w-full"
                                                    value={data.business_name}
                                                    onChange={(e) => setData('business_name', e.target.value)}
                                                    placeholder="Your business name"
                                                />
                                            </div>
                                            <InputError message={errors.business_name} className="mt-2" />
                                        </div>

                                                                                <div>
                                            <label htmlFor="whatsapp_number" className="block text-sm font-medium text-gray-700">
                                                WhatsApp Number
                                            </label>
                                            <div className="mt-1">
                                                <TextInput
                                                    id="whatsapp_number"
                                                    name="whatsapp_number"
                                                    type="tel"
                                                    required
                                                    className="w-full"
                                                    value={data.whatsapp_number}
                                                    onChange={(e) => {
                                                        let value = e.target.value;
                                                        // Remove any non-digit characters except +
                                                        value = value.replace(/[^\d+]/g, '');
                                                        
                                                        // If it starts with +234, keep it as is
                                                        if (value.startsWith('+234')) {
                                                            setData('whatsapp_number', value);
                                                        } 
                                                        // If it starts with 234, add the +
                                                        else if (value.startsWith('234')) {
                                                            setData('whatsapp_number', '+' + value);
                                                        }
                                                        // If it starts with 0, remove the 0 and add +234
                                                        else if (value.startsWith('0')) {
                                                            const trimmed = value.substring(1);
                                                            setData('whatsapp_number', '+234' + trimmed);
                                                        }
                                                        // For any other input, add +234
                                                        else if (value && !value.startsWith('+')) {
                                                            setData('whatsapp_number', '+234' + value);
                                                        }
                                                        // Handle empty input
                                                        else {
                                                            setData('whatsapp_number', value);
                                                        }
                                                    }}
                                                    placeholder="e.g., 8012345678"
                                                />
                                            </div>
                                            <InputError message={errors.whatsapp_number} className="mt-2" />
                                        </div>
                                    </div>

                                    <div>
                                        <label htmlFor="business_description" className="block text-sm font-medium text-gray-700">
                                            Business Description
                                        </label>
                                        <div className="mt-1">
                                            <textarea
                                                id="business_description"
                                                name="business_description"
                                                rows="3"
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-emerald-500 focus:border-emerald-500"
                                                value={data.business_description}
                                                onChange={(e) => setData('business_description', e.target.value)}
                                                placeholder="Brief description of your business"
                                            ></textarea>
                                        </div>
                                        <InputError message={errors.business_description} className="mt-2" />
                                    </div>

                                    <div>
                                        <label htmlFor="products_sold" className="block text-sm font-medium text-gray-700">
                                            What do you sell?
                                        </label>
                                        <div className="mt-1">
                                            <TextInput
                                                id="products_sold"
                                                name="products_sold"
                                                type="text"
                                                required
                                                className="w-full"
                                                value={data.products_sold}
                                                onChange={(e) => setData('products_sold', e.target.value)}
                                                placeholder="e.g., Electronics, Clothing, Food items"
                                            />
                                        </div>
                                        <InputError message={errors.products_sold} className="mt-2" />
                                    </div>

                                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                                        <div>
                                            <label htmlFor="category_id" className="block text-sm font-medium text-gray-700">
                                                Category
                                            </label>
                                            <div className="mt-1">
                                                <select
                                                    id="category_id"
                                                    name="category_id"
                                                    required
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-emerald-500 focus:border-emerald-500"
                                                    value={data.category_id}
                                                    onChange={(e) => setData('category_id', e.target.value)}
                                                >
                                                    <option value="">Select a category</option>
                                                    {categories.map((category) => (
                                                        <option key={category.id} value={category.id}>
                                                            {category.name}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                            <InputError message={errors.category_id} className="mt-2" />
                                        </div>

                                        <div>
                                            <label htmlFor="subcategory_id" className="block text-sm font-medium text-gray-700">
                                                Sub Category
                                            </label>
                                            <div className="mt-1">
                                                <select
                                                    id="subcategory_id"
                                                    name="subcategory_id"
                                                    required
                                                    disabled={!data.category_id || availableSubcategories.length === 0}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-emerald-500 focus:border-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                                    value={data.subcategory_id}
                                                    onChange={(e) => setData('subcategory_id', e.target.value)}
                                                >
                                                    <option value="">
                                                        {!data.category_id
                                                            ? "Select a category first"
                                                            : availableSubcategories.length === 0
                                                                ? "No subcategories available"
                                                                : "Select a subcategory"
                                                        }
                                                    </option>
                                                    {availableSubcategories.map((subcategory) => (
                                                        <option key={subcategory.id} value={subcategory.id}>
                                                            {subcategory.name}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                            <InputError message={errors.subcategory_id} className="mt-2" />
                                            <p className="mt-1 text-xs text-gray-500">
                                                {data.category_id && availableSubcategories.length > 0
                                                    ? "Choose a subcategory that best describes your business"
                                                    : data.category_id && availableSubcategories.length === 0
                                                        ? "No subcategories available for this category"
                                                        : "Select a category first to see available subcategories"
                                                }
                                            </p>
                                        </div>
                                    </div>

                                    <div>
                                        <label htmlFor="address" className="block text-sm font-medium text-gray-700">
                                            Business Address
                                        </label>
                                        <div className="mt-1">
                                            <TextInput
                                                id="address"
                                                name="address"
                                                type="text"
                                                required
                                                className="w-full"
                                                value={data.address}
                                                onChange={(e) => setData('address', e.target.value)}
                                                placeholder="Your business address"
                                            />
                                        </div>
                                        <InputError message={errors.address} className="mt-2" />
                                    </div>

                                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                                        <div>
                                            <label htmlFor="city" className="block text-sm font-medium text-gray-700">
                                                City
                                            </label>
                                            <div className="mt-1">
                                                <TextInput
                                                    id="city"
                                                    name="city"
                                                    type="text"
                                                    required
                                                    className="w-full"
                                                    value={data.city}
                                                    onChange={(e) => setData('city', e.target.value)}
                                                    placeholder="City"
                                                />
                                            </div>
                                            <InputError message={errors.city} className="mt-2" />
                                        </div>

                                        <div>
                                            <label htmlFor="state" className="block text-sm font-medium text-gray-700">
                                                State
                                            </label>
                                            <div className="mt-1">
                                                <TextInput
                                                    id="state"
                                                    name="state"
                                                    type="text"
                                                    required
                                                    className="w-full"
                                                    value={data.state}
                                                    onChange={(e) => setData('state', e.target.value)}
                                                    placeholder="State"
                                                />
                                            </div>
                                            <InputError message={errors.state} className="mt-2" />
                                        </div>

                                        <div>
                                            <label htmlFor="postal_code" className="block text-sm font-medium text-gray-700">
                                                Postal Code
                                            </label>
                                            <div className="mt-1">
                                                <TextInput
                                                    id="postal_code"
                                                    name="postal_code"
                                                    type="text"
                                                    required
                                                    className="w-full"
                                                    value={data.postal_code}
                                                    onChange={(e) => setData('postal_code', e.target.value)}
                                                    placeholder="Postal code"
                                                />
                                            </div>
                                            <InputError message={errors.postal_code} className="mt-2" />
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div>
                                <PrimaryButton
                                    type="submit"
                                    className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 disabled:opacity-50"
                                    disabled={processing}
                                >
                                    {processing ? 'Creating Account...' : 'Create Account'}
                                </PrimaryButton>
                            </div>

                            <div className="text-center">
                                <p className="text-xs text-gray-500">
                                    By creating an account, you agree to our{' '}
                                    <a href="#" className="text-emerald-600 hover:text-emerald-500">
                                        Terms of Service
                                    </a>{' '}
                                    and{' '}
                                    <a href="#" className="text-emerald-600 hover:text-emerald-500">
                                        Privacy Policy
                                    </a>
                                </p>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </GuestLayout>
    );
}
