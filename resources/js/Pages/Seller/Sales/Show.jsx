import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { ArrowLeft, Calendar, DollarSign, Package, User, Phone, MessageCircle, Edit, Check, X } from 'lucide-react';
import { useState } from 'react';

export default function SellerSaleShow({ auth, sale }) {
    const [isUpdating, setIsUpdating] = useState(false);
    const [updateData, setUpdateData] = useState({
        status: sale.status,
        seller_remarks: sale.seller_remarks || '',
    });

    const getStatusBadge = (status) => {
        const styles = {
            pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
            completed: 'bg-green-100 text-green-800 border-green-200',
            cancelled: 'bg-red-100 text-red-800 border-red-200',
        };

        return (
            <span className={`px-3 py-1 rounded-full text-sm font-medium border ${styles[status]}`}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
            </span>
        );
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const handleUpdate = (e) => {
        e.preventDefault();
        router.patch(route('sales.update', sale.id), updateData, {
            onSuccess: () => {
                setIsUpdating(false);
            }
        });
    };

    const generateWhatsAppUrl = () => {
        const message = `Hi ${sale.buyer.name}! Regarding your purchase of "${sale.product.title}" (Reference: ${sale.reference_id}). Let me know if you have any questions!`;
        return `https://wa.me/${sale.buyer.profile?.whatsapp_number}?text=${encodeURIComponent(message)}`;
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <div className="flex items-center gap-4">
                    <Link
                        href={route('sales.seller.index')}
                        className="text-gray-600 hover:text-gray-900"
                    >
                        <ArrowLeft className="h-5 w-5" />
                    </Link>
                    <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                        Sale Details - #{sale.reference_id}
                    </h2>
                    {getStatusBadge(sale.status)}
                </div>
            }
        >
            <Head title={`Sale #${sale.reference_id}`} />

            <div className="py-12">
                <div className="max-w-4xl mx-auto sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Main Content */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* Sale Information */}
                            <div className="bg-white rounded-lg shadow-sm border p-6">
                                <h3 className="text-lg font-semibold text-gray-900 mb-4">Sale Information</h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Reference ID</label>
                                        <p className="text-gray-900 font-mono">{sale.reference_id}</p>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Status</label>
                                        <div className="mt-1">{getStatusBadge(sale.status)}</div>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Total Amount</label>
                                        <div className="flex items-center text-lg font-semibold text-emerald-600">
                                            <DollarSign className="h-5 w-5 mr-1" />
                                            {sale.total_amount.toLocaleString()}
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Created Date</label>
                                        <div className="flex items-center text-gray-900">
                                            <Calendar className="h-4 w-4 mr-1" />
                                            {formatDate(sale.created_at)}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Product Information */}
                            <div className="bg-white rounded-lg shadow-sm border p-6">
                                <h3 className="text-lg font-semibold text-gray-900 mb-4">Product Details</h3>
                                <div className="flex items-start gap-4">
                                    {sale.product.image && (
                                        <img
                                            src={`/storage/${sale.product.image}`}
                                            alt={sale.product.title}
                                            className="w-20 h-20 object-cover rounded-lg"
                                        />
                                    )}
                                    <div className="flex-1">
                                        <h4 className="font-semibold text-gray-900">{sale.product.title}</h4>
                                        <p className="text-gray-600 mt-1">{sale.product.description}</p>
                                        <div className="flex items-center gap-4 mt-2">
                                            <span className="text-sm text-gray-500">
                                                Category: {sale.product.category?.name}
                                            </span>
                                            <span className="text-sm font-semibold text-emerald-600">
                                                ${sale.product.price}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Update Sale Status */}
                            <div className="bg-white rounded-lg shadow-sm border p-6">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="text-lg font-semibold text-gray-900">Update Sale</h3>
                                    {!isUpdating && (
                                        <button
                                            onClick={() => setIsUpdating(true)}
                                            className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition-colors flex items-center gap-2"
                                        >
                                            <Edit className="h-4 w-4" />
                                            Edit
                                        </button>
                                    )}
                                </div>

                                {isUpdating ? (
                                    <form onSubmit={handleUpdate} className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Status
                                            </label>
                                            <select
                                                value={updateData.status}
                                                onChange={(e) => setUpdateData({...updateData, status: e.target.value})}
                                                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                                            >
                                                <option value="pending">Pending</option>
                                                <option value="completed">Completed</option>
                                                <option value="cancelled">Cancelled</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Remarks
                                            </label>
                                            <textarea
                                                value={updateData.seller_remarks}
                                                onChange={(e) => setUpdateData({...updateData, seller_remarks: e.target.value})}
                                                rows={3}
                                                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                                                placeholder="Add any remarks about this sale..."
                                            />
                                        </div>
                                        <div className="flex gap-3">
                                            <button
                                                type="submit"
                                                className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition-colors flex items-center gap-2"
                                            >
                                                <Check className="h-4 w-4" />
                                                Update Sale
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setIsUpdating(false)}
                                                className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors flex items-center gap-2"
                                            >
                                                <X className="h-4 w-4" />
                                                Cancel
                                            </button>
                                        </div>
                                    </form>
                                ) : (
                                    <div>
                                        {sale.seller_remarks && (
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Current Remarks
                                                </label>
                                                <p className="text-gray-600 bg-gray-50 p-3 rounded-lg">
                                                    {sale.seller_remarks}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Sidebar */}
                        <div className="space-y-6">
                            {/* Buyer Information */}
                            <div className="bg-white rounded-lg shadow-sm border p-6">
                                <h3 className="text-lg font-semibold text-gray-900 mb-4">Buyer Information</h3>
                                <div className="space-y-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center">
                                            <User className="h-6 w-6 text-emerald-600" />
                                        </div>
                                        <div>
                                            <h4 className="font-semibold text-gray-900">{sale.buyer.name}</h4>
                                            <p className="text-gray-600">{sale.buyer.email}</p>
                                        </div>
                                    </div>

                                    {sale.buyer.profile?.whatsapp_number && (
                                        <div className="border-t pt-4">
                                            <h5 className="font-medium text-gray-900 mb-2">Contact Options</h5>
                                            <div className="space-y-2">
                                                <a
                                                    href={generateWhatsAppUrl()}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex items-center gap-2 text-green-600 hover:text-green-700 p-2 rounded-lg hover:bg-green-50 transition-colors"
                                                >
                                                    <MessageCircle className="h-4 w-4" />
                                                    WhatsApp: {sale.buyer.profile.whatsapp_number}
                                                </a>
                                                <a
                                                    href={`tel:${sale.buyer.profile.whatsapp_number}`}
                                                    className="flex items-center gap-2 text-blue-600 hover:text-blue-700 p-2 rounded-lg hover:bg-blue-50 transition-colors"
                                                >
                                                    <Phone className="h-4 w-4" />
                                                    Call: {sale.buyer.profile.whatsapp_number}
                                                </a>
                                            </div>
                                        </div>
                                    )}

                                    {sale.buyer.profile?.location && (
                                        <div className="border-t pt-4">
                                            <h5 className="font-medium text-gray-900 mb-1">Location</h5>
                                            <p className="text-gray-600">{sale.buyer.profile.location}</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Quick Actions */}
                            <div className="bg-white rounded-lg shadow-sm border p-6">
                                <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                                <div className="space-y-3">
                                    <Link
                                        href={route('products.view', sale.product.id)}
                                        className="block w-full bg-emerald-600 text-white text-center px-4 py-2 rounded-lg hover:bg-emerald-700 transition-colors"
                                    >
                                        View Product
                                    </Link>
                                    {sale.buyer.profile?.whatsapp_number && (
                                        <a
                                            href={generateWhatsAppUrl()}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="block w-full bg-green-600 text-white text-center px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                                        >
                                            Contact Buyer
                                        </a>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
