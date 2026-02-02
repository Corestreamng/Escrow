import { Head, useForm } from '@inertiajs/react';
                            import InputError from '@/Components/InputError';
                            import TextInput from '@/Components/TextInput';
                            import PrimaryButton from '@/Components/PrimaryButton';
                            import GuestLayout from '@/Layouts/GuestLayout';
                            import { AlertCircle } from "lucide-react";

                            export default function CreateSellerProfile() {
                                const { data, setData, post, processing, errors } = useForm({
                                    business_name: '',
                                    whatsapp_number: '',
                                    phone: '',
                                    address: '',
                                    city: '',
                                    state: '',
                                    business_description: '', // Fixed: was 'description'
                                });

                                const submit = (e) => {
                                    e.preventDefault();
                                    post(route('seller.profile.store'));
                                };

                                return (
                                    <GuestLayout>
                                        <Head title="Complete Seller Profile | EscrowTrustly" />

                                        <div className="w-full max-w-2xl">
                                            <div className="text-center mb-10">
                                                <h1 className="text-3xl font-bold text-blue-900">Complete Your Seller Profile</h1>
                                                <p className="text-gray-600 mt-2">Set up your business information to start selling</p>
                                            </div>

                                            <form onSubmit={submit} className="space-y-6">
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
                                                    <label htmlFor="business_name" className="block text-sm font-medium text-gray-700 mb-1">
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

                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                    <div>
                                                        <label htmlFor="whatsapp_number" className="block text-sm font-medium text-gray-700 mb-1">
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
                                                        <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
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

                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                                                </div>

                                                <div>
                                                    <label htmlFor="business_description" className="block text-sm font-medium text-gray-700 mb-1">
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

                                                <div className="pt-4">
                                                    <div className="text-sm text-gray-500 mb-3">
                                                        * Required fields
                                                    </div>
                                                    <PrimaryButton
                                                        className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg"
                                                        disabled={processing}
                                                    >
                                                        {processing ? 'Creating Profile...' : 'Complete Profile & Continue'}
                                                    </PrimaryButton>
                                                </div>
                                            </form>
                                        </div>
                                    </GuestLayout>
                                );
                            }
