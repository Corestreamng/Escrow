import { Head, useForm } from '@inertiajs/react';
import InputError from '@/Components/InputError';
import TextInput from '@/Components/TextInput';
import PrimaryButton from '@/Components/PrimaryButton';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { AlertCircle } from "lucide-react";

export default function EditSellerProfile({ auth, sellerProfile, success, categories = [], subcategories = [] }) {
    const { data, setData, put, processing, errors } = useForm({
        business_name: sellerProfile?.business_name || '',
        whatsapp_number: sellerProfile?.whatsapp_number || '',
        phone: sellerProfile?.phone || '',
        address: sellerProfile?.address || '',
        city: sellerProfile?.city || '',
        state: sellerProfile?.state || '',
        business_description: sellerProfile?.business_description || '',
        products_sold: sellerProfile?.products_sold || '',
        category_id: sellerProfile?.category_id || '',
        subcategory_id: sellerProfile?.subcategory_id || '',
        postal_code: sellerProfile?.postal_code || '',
    });

    const submit = (e) => {
        e.preventDefault();
        put(route('seller.profile.update'));
    };

    // Get current category and subcategory names for display
    const currentCategory = categories.find(cat => cat.id === sellerProfile?.category_id);
    const currentSubcategory = subcategories.find(sub => sub.id === sellerProfile?.subcategory_id);

    // Show loading state if sellerProfile is not loaded yet
    if (!sellerProfile) {
        return (
            <AuthenticatedLayout
                user={auth.user}
                header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Edit Seller Profile</h2>}
            >
                <Head title="Edit Seller Profile | EscrowTrustly" />
                <div className="py-12">
                    <div className="max-w-4xl mx-auto sm:px-6 lg:px-8">
                        <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                            <div className="p-6 text-center">
                                <div
                                    className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                                <p className="mt-2 text-gray-500">Loading profile...</p>
                            </div>
                        </div>
                    </div>
                </div>
            </AuthenticatedLayout>
        );
    }

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Edit Seller Profile</h2>}
        >
            <Head title="Edit Seller Profile | EscrowTrustly" />

            <div className="py-12">
                <div className="max-w-4xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900">
                            <div className="mb-6">
                                <h3 className="text-lg font-semibold text-gray-900">Business Information</h3>
                                <p className="text-gray-600 mt-1">Update your seller profile information</p>
                            </div>

                            {/* Add approval status banner */}
                            {!sellerProfile.is_approved && (
                                <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 p-4 rounded-md mb-4">
                                    <div className="flex">
                                        <AlertCircle className="h-5 w-5 text-yellow-500 mr-2" />
                                        <div>
                                            <h3 className="text-sm font-medium">Account Pending Approval</h3>
                                            <p className="text-xs">Your seller account is awaiting approval by an administrator.
                                                You won't be able to add products until your account is approved.</p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {sellerProfile.is_approved && (
                                <div className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-md mb-4">
                                    <div className="flex">
                                        <AlertCircle className="h-5 w-5 text-green-500 mr-2" />
                                        <div>
                                            <h3 className="text-sm font-medium">Account Approved</h3>
                                            <p className="text-xs">Your seller account has been approved. You can now add products.</p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <form onSubmit={submit} className="space-y-6">
                                {success && (
                                    <div className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-md mb-4">
                                        <div className="flex">
                                            <AlertCircle className="h-5 w-5 text-green-500 mr-2" />
                                            <div>
                                                <h3 className="text-sm font-medium">Profile updated successfully</h3>
                                                <p className="text-xs">Your seller profile has been updated.</p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {Object.keys(errors).length > 0 && (
                                    <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-md mb-4">
                                        <div className="flex">
                                            <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
                                            <div>
                                                <h3 className="text-sm font-medium">There were errors with your submission</h3>
                                                <ul className="mt-1 text-xs list-disc list-inside">
                                                    {Object.entries(errors).map(([field, message]) => (
                                                        <li key={field}>{message}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <div>
                                    <label htmlFor="business_name"
                                        className="block text-sm font-medium text-gray-700 mb-1">
                                        Business Name *
                                    </label>
                                    <TextInput
                                        id="business_name"
                                        name="business_name"
                                        value={data.business_name}
                                        className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                                        onChange={(e) => setData('business_name', e.target.value)}
                                        placeholder="Your Business Name"
                                        required
                                    />
                                    <InputError message={errors.business_name} className="mt-1" />
                                </div>

                                <div>
                                    <label htmlFor="products_sold"
                                        className="block text-sm font-medium text-gray-700 mb-1">
                                        What do you sell? *
                                    </label>
                                    <TextInput
                                        id="products_sold"
                                        name="products_sold"
                                        value={data.products_sold}
                                        className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                                        onChange={(e) => setData('products_sold', e.target.value)}
                                        placeholder="e.g., Electronics, Clothing, Food items"
                                        required
                                    />
                                    <p className="text-xs text-gray-500 mt-1">Describe the types of products or services you offer</p>
                                    <InputError message={errors.products_sold} className="mt-1" />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label htmlFor="category_id" className="block text-sm font-medium text-gray-700 mb-1">
                                            Category *
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="text"
                                                value={currentCategory ? currentCategory.name : 'No category set'}
                                                disabled
                                                className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-gray-100 text-gray-700 cursor-not-allowed"
                                            />
                                        </div>
                                        <p className="text-xs text-gray-500 mt-1">
                                            🔒 Category cannot be changed after registration. 
                                        </p>
                                        <InputError message={errors.category_id} className="mt-1" />
                                    </div>

                                    <div>
                                        <label htmlFor="subcategory_id" className="block text-sm font-medium text-gray-700 mb-1">
                                            Subcategory *
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="text"
                                                value={currentSubcategory ? currentSubcategory.name : 'No subcategory set'}
                                                disabled
                                                className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-gray-100 text-gray-700 cursor-not-allowed"
                                            />
                                        </div>
                                        <p className="text-xs text-gray-500 mt-1">
                                            🔒 Subcategory cannot be changed after registration.
                                        </p>
                                        <InputError message={errors.subcategory_id} className="mt-1" />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label htmlFor="whatsapp_number"
                                            className="block text-sm font-medium text-gray-700 mb-1">
                                            WhatsApp Number *
                                        </label>
                                        <TextInput
                                            id="whatsapp_number"
                                            name="whatsapp_number"
                                            value={data.whatsapp_number}
                                            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                                            onChange={(e) => setData('whatsapp_number', e.target.value)}
                                            placeholder="+2348123456789"
                                            required
                                        />
                                        <p className="text-xs text-gray-500 mt-1">Include country code</p>
                                        <InputError message={errors.whatsapp_number} className="mt-1" />
                                    </div>

                                    <div>
                                        <label htmlFor="phone"
                                            className="block text-sm font-medium text-gray-700 mb-1">
                                            Phone Number
                                        </label>
                                        <TextInput
                                            id="phone"
                                            name="phone"
                                            value={data.phone}
                                            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                                            onChange={(e) => setData('phone', e.target.value)}
                                            placeholder="+2348123456789"
                                        />
                                        <p className="text-xs text-gray-500 mt-1">Optional alternate contact</p>
                                        <InputError message={errors.phone} className="mt-1" />
                                    </div>
                                </div>

                                <div>
                                    <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">
                                        Business Address *
                                    </label>
                                    <textarea
                                        id="address"
                                        name="address"
                                        value={data.address}
                                        onChange={(e) => setData('address', e.target.value)}
                                        className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                                        rows="3"
                                        placeholder="Your business address"
                                        required
                                    />
                                    <InputError message={errors.address} className="mt-1" />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div>
                                        <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">
                                            City *
                                        </label>
                                        <TextInput
                                            id="city"
                                            name="city"
                                            value={data.city}
                                            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                                            onChange={(e) => setData('city', e.target.value)}
                                            placeholder="Lagos"
                                            required
                                        />
                                        <InputError message={errors.city} className="mt-1" />
                                    </div>

                                    <div>
                                        <label htmlFor="state" className="block text-sm font-medium text-gray-700 mb-1">
                                            State *
                                        </label>
                                        <select
                                            id="state"
                                            name="state"
                                            value={data.state}
                                            onChange={(e) => setData('state', e.target.value)}
                                            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                                            required
                                        >
                                            <option value="">Select State</option>
                                            <option value="Abia">Abia</option>
                                            <option value="Adamawa">Adamawa</option>
                                            <option value="Akwa Ibom">Akwa Ibom</option>
                                            <option value="Anambra">Anambra</option>
                                            <option value="Bauchi">Bauchi</option>
                                            <option value="Bayelsa">Bayelsa</option>
                                            <option value="Benue">Benue</option>
                                            <option value="Borno">Borno</option>
                                            <option value="Cross River">Cross River</option>
                                            <option value="Delta">Delta</option>
                                            <option value="Ebonyi">Ebonyi</option>
                                            <option value="Edo">Edo</option>
                                            <option value="Ekiti">Ekiti</option>
                                            <option value="Enugu">Enugu</option>
                                            <option value="FCT">FCT</option>
                                            <option value="Gombe">Gombe</option>
                                            <option value="Imo">Imo</option>
                                            <option value="Jigawa">Jigawa</option>
                                            <option value="Kaduna">Kaduna</option>
                                            <option value="Kano">Kano</option>
                                            <option value="Katsina">Katsina</option>
                                            <option value="Kebbi">Kebbi</option>
                                            <option value="Kogi">Kogi</option>
                                            <option value="Kwara">Kwara</option>
                                            <option value="Lagos">Lagos</option>
                                            <option value="Nasarawa">Nasarawa</option>
                                            <option value="Niger">Niger</option>
                                            <option value="Ogun">Ogun</option>
                                            <option value="Ondo">Ondo</option>
                                            <option value="Osun">Osun</option>
                                            <option value="Oyo">Oyo</option>
                                            <option value="Plateau">Plateau</option>
                                            <option value="Rivers">Rivers</option>
                                            <option value="Sokoto">Sokoto</option>
                                            <option value="Taraba">Taraba</option>
                                            <option value="Yobe">Yobe</option>
                                            <option value="Zamfara">Zamfara</option>
                                        </select>
                                        <InputError message={errors.state} className="mt-1" />
                                    </div>

                                    <div>
                                        <label htmlFor="postal_code" className="block text-sm font-medium text-gray-700 mb-1">
                                            Postal Code *
                                        </label>
                                        <TextInput
                                            id="postal_code"
                                            name="postal_code"
                                            value={data.postal_code}
                                            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                                            onChange={(e) => setData('postal_code', e.target.value)}
                                            placeholder="e.g., 100001"
                                            required
                                        />
                                        <InputError message={errors.postal_code} className="mt-1" />
                                    </div>
                                </div>

                                <div>
                                    <label htmlFor="business_description"
                                        className="block text-sm font-medium text-gray-700 mb-1">
                                        Business Description
                                    </label>
                                    <textarea
                                        id="business_description"
                                        name="business_description"
                                        value={data.business_description}
                                        onChange={(e) => setData('business_description', e.target.value)}
                                        className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                                        rows="4"
                                        placeholder="Tell buyers about your business..."
                                    />
                                    <InputError message={errors.business_description} className="mt-1" />
                                </div>

                                <div className="flex items-center justify-between pt-4 border-t">
                                    <div className="text-sm text-gray-500">
                                        * Required fields
                                    </div>
                                    <PrimaryButton
                                        className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg"
                                        disabled={processing}
                                    >
                                        {processing ? 'Updating...' : 'Update Profile'}
                                    </PrimaryButton>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
