import { Head, Link, useForm } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { ArrowLeft, Calendar, DollarSign, Package, User, Phone, MessageCircle, ExternalLink, Star } from 'lucide-react';
import { useState } from 'react';

export default function BuyerSaleShow({ auth, sale, existingRating }) {
    const [hoveredRating, setHoveredRating] = useState(0);

    const { data, setData, post, processing, reset, errors } = useForm({
        rating: existingRating ? existingRating.rating : 0,
        comment: existingRating ? existingRating.comment : '',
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

    const generateWhatsAppUrl = () => {
        const message = `Hi ${sale.seller.name}! Regarding my purchase of "${sale.product.title}" (Reference: ${sale.reference_id}). I wanted to follow up on the status. Thank you!`;
        return `https://wa.me/${sale.seller.profile?.whatsapp_number}?text=${encodeURIComponent(message)}`;
    };

    const handleSubmitRating = (e) => {
        e.preventDefault();
        post(route('sales.submit-rating', sale.id), {
            onSuccess: () => {
                // Flash message is handled by the backend
            },
        });
    };

    const renderStars = (filled) => {
        return Array(5).fill(0).map((_, i) => (
            <Star
                key={i}
                className={`h-6 w-6 ${i < filled ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
            />
        ));
    };

    const renderRatingForm = () => {
        if (sale.status !== 'completed') {
            return null;
        }

        return (
            <div className="bg-white rounded-lg shadow-sm border p-6 mt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    {existingRating ? "Your Rating" : "Rate This Seller"}
                </h3>

                {existingRating ? (
                    <div className="space-y-4">
                        <div className="flex items-center">
                            <div className="flex mr-2">{renderStars(existingRating.rating)}</div>
                            <span className="text-sm text-gray-500">Submitted on {formatDate(existingRating.created_at)}</span>
                        </div>

                        {existingRating.comment && (
                            <div className="bg-gray-50 p-4 rounded-lg">
                                <p className="text-gray-700">{existingRating.comment}</p>
                            </div>
                        )}

                        <div className="pt-4">
                            <button
                                onClick={() => setData({
                                    rating: existingRating.rating,
                                    comment: existingRating.comment || ''
                                })}
                                className="text-sm text-blue-600 hover:text-blue-800 underline"
                            >
                                Edit your rating
                            </button>
                        </div>
                    </div>
                ) : (
                    <form onSubmit={handleSubmitRating} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Your Rating</label>
                            <div className="flex">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                        key={star}
                                        type="button"
                                        onClick={() => setData('rating', star)}
                                        onMouseEnter={() => setHoveredRating(star)}
                                        onMouseLeave={() => setHoveredRating(0)}
                                        className="p-1"
                                    >
                                        <Star
                                            className={`h-8 w-8 ${
                                                star <= (hoveredRating || data.rating)
                                                    ? 'fill-yellow-400 text-yellow-400'
                                                    : 'text-gray-300'
                                            }`}
                                        />
                                    </button>
                                ))}
                            </div>
                            {errors.rating && <p className="mt-1 text-sm text-red-600">{errors.rating}</p>}
                        </div>

                        <div>
                            <label htmlFor="comment" className="block text-sm font-medium text-gray-700 mb-1">
                                Your Comment (Optional)
                            </label>
                            <textarea
                                id="comment"
                                rows="3"
                                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                                placeholder="Share your experience with this seller..."
                                value={data.comment}
                                onChange={(e) => setData('comment', e.target.value)}
                            />
                            {errors.comment && <p className="mt-1 text-sm text-red-600">{errors.comment}</p>}
                        </div>

                        <div>
                            <button
                                type="submit"
                                disabled={processing || data.rating === 0}
                                className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                            >
                                {processing ? 'Submitting...' : existingRating ? 'Update Rating' : 'Submit Rating'}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        );
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <div className="flex items-center gap-4">
                    <Link
                        href={route('sales.buyer.index')}
                        className="text-gray-600 hover:text-gray-900"
                    >
                        <ArrowLeft className="h-5 w-5" />
                    </Link>
                    <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                        Purchase Details - #{sale.reference_id}
                    </h2>
                    {getStatusBadge(sale.status)}
                </div>
            }
        >
            <Head title={`Purchase #${sale.reference_id}`} />

            <div className="py-12">
                <div className="max-w-4xl mx-auto sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Main Content */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* Purchase Information */}
                            <div className="bg-white rounded-lg shadow-sm border p-6">
                                <h3 className="text-lg font-semibold text-gray-900 mb-4">Purchase Information</h3>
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
                                        <label className="text-sm font-medium text-gray-500">Purchase Date</label>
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
                                                ₦{sale.product.price}
                                            </span>
                                        </div>
                                        <div className="mt-3">
                                            <Link
                                                href={route('products.show', sale.product.id)}
                                                className="inline-flex items-center gap-1 text-sm text-emerald-600 hover:text-emerald-700"
                                            >
                                                <ExternalLink className="h-4 w-4" />
                                                View Product Page
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Seller Remarks */}
                            {sale.seller_remarks && (
                                <div className="bg-white rounded-lg shadow-sm border p-6">
                                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Seller Notes</h3>
                                    <div className="bg-gray-50 p-4 rounded-lg">
                                        <p className="text-gray-700">{sale.seller_remarks}</p>
                                    </div>
                                </div>
                            )}

                            {/* Rating Section */}
                            {renderRatingForm()}
                        </div>

                        {/* Sidebar */}
                        <div className="space-y-6">
                            {/* Seller Information */}
                            <div className="bg-white rounded-lg shadow-sm border p-6">
                                <h3 className="text-lg font-semibold text-gray-900 mb-4">Seller Information</h3>
                                <div className="space-y-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                                            <User className="h-6 w-6 text-blue-600" />
                                        </div>
                                        <div>
                                            <h4 className="font-semibold text-gray-900">{sale.seller.name}</h4>
                                            <p className="text-gray-600">{sale.seller.email}</p>
                                        </div>
                                    </div>

                                    {sale.seller.profile?.whatsapp_number && (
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
                                                    WhatsApp: {sale.seller.profile.whatsapp_number}
                                                </a>
                                                <a
                                                    href={`tel:${sale.seller.profile.whatsapp_number}`}
                                                    className="flex items-center gap-2 text-blue-600 hover:text-blue-700 p-2 rounded-lg hover:bg-blue-50 transition-colors"
                                                >
                                                    <Phone className="h-4 w-4" />
                                                    Call: {sale.seller.profile.whatsapp_number}
                                                </a>
                                            </div>
                                        </div>
                                    )}

                                    {sale.seller.profile?.business_name && (
                                        <div className="border-t pt-4">
                                            <h5 className="font-medium text-gray-900 mb-1">Business</h5>
                                            <p className="text-gray-600">{sale.seller.profile.business_name}</p>
                                        </div>
                                    )}

                                    {sale.seller.profile?.location && (
                                        <div className="border-t pt-4">
                                            <h5 className="font-medium text-gray-900 mb-1">Location</h5>
                                            <p className="text-gray-600">{sale.seller.profile.location}</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Purchase Timeline */}
                            <div className="bg-white rounded-lg shadow-sm border p-6">
                                <h3 className="text-lg font-semibold text-gray-900 mb-4">Purchase Timeline</h3>
                                <div className="space-y-3">
                                    <div className="flex items-center gap-3">
                                        <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
                                        <div>
                                            <p className="text-sm font-medium text-gray-900">Purchase Initiated</p>
                                            <p className="text-xs text-gray-500">{formatDate(sale.created_at)}</p>
                                        </div>
                                    </div>
                                    {sale.whatsapp_clicked_at && (
                                        <div className="flex items-center gap-3">
                                            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-900">Seller Contacted</p>
                                                <p className="text-xs text-gray-500">{formatDate(sale.whatsapp_clicked_at)}</p>
                                            </div>
                                        </div>
                                    )}
                                    {sale.status === 'completed' && (
                                        <div className="flex items-center gap-3">
                                            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-900">Purchase Completed</p>
                                                <p className="text-xs text-gray-500">{formatDate(sale.updated_at)}</p>
                                            </div>
                                        </div>
                                    )}
                                    {sale.status === 'cancelled' && (
                                        <div className="flex items-center gap-3">
                                            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-900">Purchase Cancelled</p>
                                                <p className="text-xs text-gray-500">{formatDate(sale.updated_at)}</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Quick Actions */}
                            <div className="bg-white rounded-lg shadow-sm border p-6">
                                <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                                <div className="space-y-3">
                                    <Link
                                        href={route('products.show', sale.product.id)}
                                        className="block w-full bg-emerald-600 text-white text-center px-4 py-2 rounded-lg hover:bg-emerald-700 transition-colors"
                                    >
                                        View Product
                                    </Link>
                                    {sale.seller.profile?.whatsapp_number && (
                                        <a
                                            href={generateWhatsAppUrl()}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="block w-full bg-green-600 text-white text-center px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                                        >
                                            Contact Seller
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
