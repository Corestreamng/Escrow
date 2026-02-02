import { Head, Link, router, usePage } from '@inertiajs/react';
import GuestLayout from "@/Layouts/GuestLayout.jsx";
import { Heart, MessageCircle, Eye, ShoppingCart, ArrowLeft, Share2, ImageOff, X } from 'lucide-react';
import { toast } from 'sonner';
import { useState, useEffect } from 'react';

export default function ProductShow({ product }) {
    const { auth } = usePage().props;
    const [isLoading, setIsLoading] = useState(false);
    const [imageLoaded, setImageLoaded] = useState(false);
    const [isImageEnlarged, setIsImageEnlarged] = useState(false);
    const [isMobile, setIsMobile] = useState(false);

    // Check for mobile screen size
    useEffect(() => {
        const checkScreenSize = () => {
            setIsMobile(window.innerWidth < 768);
        };

        checkScreenSize();
        window.addEventListener('resize', checkScreenSize);

        return () => {
            window.removeEventListener('resize', checkScreenSize);
        };
    }, []);

    const handleBuyNow = async () => {
        if (!auth.user) {
            router.visit(route('login'), {
                data: { redirect: route('products.show', product.id) }
            });
            return;
        }

        if (isLoading) return;

        setIsLoading(true);

        try {
            const response = await fetch(route('sales.initiate', product.id), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content'),
                    'X-Requested-With': 'XMLHttpRequest'
                },
                credentials: 'same-origin'
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();

            if (data.success && data.whatsapp_url) {
                toast.success('Redirecting to WhatsApp...', {
                    description: data.message || 'Opening WhatsApp to contact the seller'
                });

                setTimeout(() => {
                    window.open(data.whatsapp_url, '_blank');
                }, 500);
            } else {
                toast.error(data.error || 'Something went wrong. Please try again.', {
                    description: 'Unable to initiate the purchase'
                });
            }
        } catch (error) {
            console.error('Error initiating sale:', error);
            toast.error('Something went wrong. Please try again.', {
                description: 'Please check your connection and try again'
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleSaveProduct = () => {
        if (!auth.user) {
            router.visit(route('login'), {
                data: { redirect: route('products.show', product.id) }
            });
            return;
        }

        toast.info('Save functionality coming soon!', {
            description: 'This feature is under development'
        });
    };

    const handleShareProduct = () => {
        if (navigator.share) {
            navigator.share({
                title: product.title,
                text: `Check out this product: ${product.title}`,
                url: window.location.href,
            })
                .then(() => toast.success('Shared successfully!'))
                .catch((error) => console.log('Error sharing', error));
        } else {
            // Fallback for browsers that don't support Web Share API
            navigator.clipboard.writeText(window.location.href);
            toast.success('Link copied to clipboard!', {
                description: 'You can now share it with your friends'
            });
        }
    };

    const toggleImageEnlargement = () => {
        setIsImageEnlarged(!isImageEnlarged);
    };

    return (
        <GuestLayout>
            <Head title={product.title} />

            <div className="min-h-screen bg-white">
                {/* Breadcrumb - More responsive */}
                <div className="bg-gray-50 border-b border-gray-200">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
                        <div className="flex flex-wrap items-center gap-y-2 gap-x-2 text-sm">
                            <Link
                                href={route('products.index')}
                                className="flex items-center text-emerald-600 hover:text-emerald-700"
                            >
                                <ArrowLeft className="h-4 w-4 mr-1" />
                                <span className="hidden sm:inline">Back to Products</span>
                                <span className="sm:hidden">Back</span>
                            </Link>
                            <span className="text-gray-400">/</span>
                            <span className="text-gray-600 truncate max-w-[100px] sm:max-w-none">
                                {product.category?.name || 'Uncategorized'}
                            </span>
                            <span className="text-gray-400">/</span>
                            <span className="text-gray-900 font-medium truncate max-w-[120px] sm:max-w-[200px] md:max-w-none">
                                {product.title}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Product Details */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
                        {/* Product Image - with responsive loading and enlargement */}
                        <div className="space-y-3 order-1">
                            <div
                                onClick={toggleImageEnlargement}
                                className={`relative overflow-hidden bg-gray-50 border border-gray-200 rounded-lg 
                                    ${isImageEnlarged ? 'cursor-zoom-out fixed inset-0 z-50 bg-black bg-opacity-75 flex items-center justify-center m-0 p-4' : 'cursor-zoom-in aspect-square'}`}
                            >
                                {product.image ? (
                                    <>
                                        {!imageLoaded && (
                                            <div className="absolute inset-0 flex items-center justify-center">
                                                <div className="animate-pulse flex items-center justify-center w-full h-full bg-gray-100">
                                                    <ShoppingCart className="h-16 w-16 text-gray-300" />
                                                </div>
                                            </div>
                                        )}
                                        <img
                                            src={`/storage/${product.image}`}
                                            alt={product.title}
                                            className={`${isImageEnlarged
                                                ? 'max-h-full max-w-full object-contain'
                                                : 'w-full h-full object-contain'
                                                } transition-opacity duration-300 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
                                            onLoad={() => setImageLoaded(true)}
                                            onError={() => {
                                                setImageLoaded(false);
                                            }}
                                        />
                                    </>
                                ) : (
                                    <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 p-8">
                                        <ImageOff className="w-16 h-16 mb-4" />
                                        <p className="text-center text-sm text-gray-500">No image available</p>
                                    </div>
                                )}

                                {/* Image controls */}
                                {isImageEnlarged && (
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setIsImageEnlarged(false);
                                        }}
                                        className="absolute top-4 right-4 bg-white rounded-full p-2 shadow-lg"
                                    >
                                        <X className="h-6 w-6" />
                                    </button>
                                )}

                                {imageLoaded && product.image && !isImageEnlarged && (
                                    <div className="absolute bottom-2 right-2 bg-white/80 backdrop-blur-sm rounded-full p-2">
                                        <Eye className="h-4 w-4 text-gray-700" />
                                    </div>
                                )}
                            </div>

                            {/* Image caption and actions */}
                            {product.image && imageLoaded && !isImageEnlarged && (
                                <div className="hidden sm:flex justify-center">
                                    <p className="text-xs text-gray-500">
                                        Click on the image to enlarge
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Product Info - Improved stacking for mobile */}
                        <div className="space-y-5 sm:space-y-6 order-2">
                            {/* Category & Status - With responsive layout */}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div className="flex flex-wrap gap-2">
                                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-emerald-100 text-emerald-800">
                                        {product.category?.name || 'Uncategorized'}
                                    </span>
                                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${product.is_active
                                            ? 'bg-green-100 text-green-800'
                                            : 'bg-red-100 text-red-800'
                                        }`}>
                                        {product.is_active ? 'Available' : 'Unavailable'}
                                    </span>
                                </div>
                                <div className="flex items-center space-x-3">

                                    <div className="flex items-center space-x-1 text-gray-500">
                                        <Eye className="h-4 w-4" />
                                        <span className="text-sm">
                                            {product.analytics?.views_count || 0}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Title */}
                            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 break-words hyphens-auto">
                                {product.title}
                            </h1>

                            {/* Price */}
                            <div className="text-2xl sm:text-3xl font-bold text-emerald-600">
                                ₦{Number(product.price).toLocaleString()}
                            </div>

                            {/* Description - With proper text wrapping */}
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-3">
                                    Description
                                </h3>
                                <div className="prose prose-sm sm:prose max-w-none text-gray-700 break-words">
                                    <p className="whitespace-pre-line">
                                        {product.description}
                                    </p>
                                </div>
                            </div>

                            {/* Tags - Responsive wrapping */}
                            {Array.isArray(product.tags) && product.tags.length > 0 && (
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 mb-3">
                                        Tags
                                    </h3>
                                    <div className="flex flex-wrap gap-2">
                                        {product.tags.map((tag, index) => (
                                            <span
                                                key={index}
                                                className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-full"
                                            >
                                                #{tag}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Seller Info - Responsive layout */}
                            <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                                <h3 className="text-lg font-semibold text-gray-900 mb-3">
                                    Seller Information
                                </h3>
                                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                                    <div className="flex items-center">
                                        <div className="w-12 h-12 bg-emerald-600 rounded-full flex items-center justify-center flex-shrink-0">
                                            <span className="text-lg font-bold text-white">
                                                {product.seller.name.charAt(0).toUpperCase()}
                                            </span>
                                        </div>
                                        <div className="ml-4">
                                            <p className="font-medium text-gray-900">
                                                {product.seller.name}
                                            </p>
                                            <p className="text-sm text-gray-500">
                                                {product.seller.profile?.business_name || 'Individual Seller'}
                                            </p>
                                        </div>
                                    </div>
                                    {product.seller.profile?.city && (
                                        <div className="mt-2 sm:mt-0 sm:ml-auto">
                                            <p className="text-sm text-gray-500 flex items-center">
                                                📍 {product.seller.profile.city}, {product.seller.profile.state}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="space-y-4">
                                {!isMobile && (
                                <div className="flex gap-3 flex-col sm:flex-row">
                                    <button
                                        onClick={handleBuyNow}
                                        disabled={!product.is_active || isLoading}
                                        className={`flex-1 flex items-center justify-center px-6 py-3 rounded-lg font-semibold transition-colors ${product.is_active && !isLoading
                                                ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm hover:shadow'
                                                : 'bg-gray-400 text-white cursor-not-allowed'
                                            }`}
                                    >
                                        <MessageCircle className={`w-5 h-5 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                                        {isLoading
                                            ? 'Processing...'
                                            : product.is_active
                                                ? 'Buy Now (WhatsApp)'
                                                : 'Not Available'
                                        }
                                    </button>


                                </div>)}

                                {/* Auth prompt with better mobile spacing */}
                                {!auth.user && (
                                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 sm:p-4">
                                        <p className="text-sm text-blue-700">
                                            <strong>Sign in required:</strong> Please{' '}
                                            <Link
                                                href={route('login')}
                                                className="font-semibold underline hover:text-blue-800"
                                            >
                                                sign in
                                            </Link>{' '}
                                            or{' '}
                                            <Link
                                                href={route('register')}
                                                className="font-semibold underline hover:text-blue-800"
                                            >
                                                create an account
                                            </Link>{' '}
                                            to purchase this product.
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* Product Meta - Responsive grid */}
                            <div className="border-t border-gray-200 pt-4 sm:pt-6">
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 text-xs sm:text-sm">
                                    <div>
                                        <span className="text-gray-500">Status:</span>
                                        <span className={`ml-1 font-semibold ${product.is_active ? 'text-emerald-600' : 'text-red-600'
                                            }`}>
                                            {product.is_active ? 'Available' : 'Unavailable'}
                                        </span>
                                    </div>
                                    <div>
                                        <span className="text-gray-500">Listed:</span>
                                        <span className="ml-1 text-gray-900">
                                            {new Date(product.created_at).toLocaleDateString()}
                                        </span>
                                    </div>
                                    {product.analytics && (
                                        <>
                                            <div>
                                                <span className="text-gray-500">Views:</span>
                                                <span className="ml-1 text-gray-900">
                                                    {product.analytics.views_count || 0}
                                                </span>
                                            </div>
                                            <div>
                                                <span className="text-gray-500">Interest:</span>
                                                <span className="ml-1 text-gray-900">
                                                    {product.analytics.buy_clicks_count || 0} clicks
                                                </span>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Floating buttons for mobile - Fixed to bottom */}
            {isMobile && (
                <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-3 shadow-lg z-40">
                    <div className="flex gap-2">
                        <button
                            onClick={handleBuyNow}
                            disabled={!product.is_active || isLoading}
                            className={`flex-1 flex items-center justify-center px-4 py-3 rounded-lg font-semibold ${product.is_active && !isLoading
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-gray-400 text-white'
                                }`}
                        >
                            <MessageCircle className={`w-5 h-5 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                            {isLoading ? 'Processing...' : 'Buy Now'}
                        </button>

                    </div>
                </div>
            )}
        </GuestLayout>
    );
}