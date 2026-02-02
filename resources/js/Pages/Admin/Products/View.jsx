import { Head, Link } from '@inertiajs/react';
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout.jsx";
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card.jsx';
import { Button } from '@/components/ui/button.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import { Separator } from '@/components/ui/separator.jsx';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback } from '@/components/ui/avatar.jsx';
import {
  ArrowLeft, Package, Edit, Trash2, Tag,
  DollarSign, Calendar, User, CheckCircle, XCircle,
  ShoppingCart, Star, Eye, MessageSquare, ExternalLink,
  BarChart2, Image as ImageIcon, MessageCircle
} from 'lucide-react';

export default function ProductDetail({ product, seller_whatsapp }) {
    const formatPrice = (price) => {
        return `₦${Number(price).toLocaleString('en-NG')}`;
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const renderStars = (rating) => {
        return Array.from({ length: 5 }, (_, i) => (
            <Star
                key={i}
                className={`h-4 w-4 ${i < Math.floor(rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
            />
        ));
    };

    return (
        <AuthenticatedLayout>
            <Head title={`Product: ${product.title}`} />

            <div className="min-h-screen bg-emerald-50">
                <div className="max-w-5xl mx-auto space-y-6 p-6">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div className="flex items-center space-x-3">
                            <Link href={route('admin.products')}>
                                <Button variant="ghost" size="sm" className="text-emerald-700 hover:bg-emerald-100">
                                    <ArrowLeft className="h-4 w-4 mr-2" />
                                    Back to Products
                                </Button>
                            </Link>
                            <Separator orientation="vertical" className="h-6 hidden sm:block" />
                            <div>
                                <h1 className="text-2xl font-bold text-emerald-800">{product.title}</h1>
                                <p className="text-sm text-emerald-600">Product ID: {product.id}</p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-2">
                            <Badge variant={product.is_active ? 'default' : 'secondary'} className={product.is_active ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : ''}>
                                {product.is_active ? (
                                    <CheckCircle className="h-3 w-3 mr-1" />
                                ) : (
                                    <XCircle className="h-3 w-3 mr-1" />
                                )}
                                {product.is_active ? 'Active' : 'Inactive'}
                            </Badge>
                            <Link href={route('admin.products.edit', product.id)}>
                                <Button variant="outline" size="sm" className="border-emerald-300 text-emerald-700 hover:bg-emerald-50">
                                    <Edit className="h-4 w-4 mr-2" />
                                    Edit
                                </Button>
                            </Link>
                        </div>
                    </div>

                    {/* Main Content */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Product Info */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* Image Card */}
                            <Card className="border-emerald-200">
                                <CardContent className="p-6">
                                    <div className="bg-emerald-50 rounded-lg p-4 flex justify-center border border-emerald-100">
                                        {product.image ? (
                                            <img
                                                src={`/storage/${product.image}`}
                                                alt={product.title}
                                                className="h-64 object-contain"
                                            />
                                        ) : (
                                            <div className="h-64 w-full flex items-center justify-center">
                                                <div className="text-center">
                                                    <ImageIcon className="h-16 w-16 text-emerald-300 mx-auto" />
                                                    <p className="text-emerald-400 mt-2">No image available</p>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Detail Tabs */}
                            <Card className="border-emerald-200">
                                <Tabs defaultValue="details">
                                    <CardHeader className="bg-emerald-50 border-b border-emerald-200">
                                        <TabsList className="grid grid-cols-3 bg-emerald-100">
                                            <TabsTrigger value="details" className="flex items-center data-[state=active]:bg-emerald-200 data-[state=active]:text-emerald-800">
                                                <Package className="h-4 w-4 mr-2" />
                                                Details
                                            </TabsTrigger>
                                            <TabsTrigger value="stats" className="flex items-center data-[state=active]:bg-emerald-200 data-[state=active]:text-emerald-800">
                                                <BarChart2 className="h-4 w-4 mr-2" />
                                                Analytics
                                            </TabsTrigger>
                                            <TabsTrigger value="reviews" className="flex items-center data-[state=active]:bg-emerald-200 data-[state=active]:text-emerald-800">
                                                <MessageSquare className="h-4 w-4 mr-2" />
                                                Seller Ratings ({product.seller?.total_ratings || 0})
                                            </TabsTrigger>
                                        </TabsList>
                                    </CardHeader>
                                    <CardContent className="p-6">
                                        <TabsContent value="details" className="mt-0">
                                            <div className="space-y-4">
                                                <div>
                                                    <h3 className="text-lg font-medium mb-2 text-emerald-800">Description</h3>
                                                    <p className="text-gray-700 whitespace-pre-wrap">{product.description}</p>
                                                </div>

                                                <Separator className="bg-emerald-200" />

                                                <div>
                                                    <h3 className="text-lg font-medium mb-2 text-emerald-800">Tags</h3>
                                                    <div className="flex flex-wrap gap-2">
                                                        {product.tags && product.tags.length > 0 ? (
                                                            product.tags.map((tag, index) => (
                                                                <Badge key={index} variant="secondary" className="bg-emerald-100 text-emerald-800">
                                                                    <Tag className="h-3 w-3 mr-1" />
                                                                    {tag}
                                                                </Badge>
                                                            ))
                                                        ) : (
                                                            <p className="text-sm text-emerald-600">No tags assigned</p>
                                                        )}
                                                    </div>
                                                </div>

                                                {seller_whatsapp && (
                                                    <>
                                                        <Separator className="bg-emerald-200" />
                                                        <div>
                                                            <h3 className="text-lg font-medium mb-2 text-emerald-800">Contact</h3>
                                                            <a href={seller_whatsapp} target="_blank" rel="noopener noreferrer"
                                                               className="inline-flex items-center text-green-600 hover:text-green-700">
                                                                <MessageCircle className="h-4 w-4 mr-2" />
                                                                WhatsApp Contact Link
                                                                <ExternalLink className="h-3 w-3 ml-1" />
                                                            </a>
                                                        </div>
                                                    </>
                                                )}
                                            </div>
                                        </TabsContent>

                                        <TabsContent value="stats" className="mt-0">
                                            <div className="space-y-6">
                                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                                    <div className="bg-blue-50 p-4 rounded-lg text-center border border-blue-200">
                                                        <Eye className="h-6 w-6 text-blue-500 mx-auto mb-2" />
                                                        <p className="text-sm text-blue-600 font-medium">Total Views</p>
                                                        <p className="text-2xl font-bold text-blue-800">
                                                            {product.analytics?.views_count || 0}
                                                        </p>
                                                    </div>
                                                    <div className="bg-green-50 p-4 rounded-lg text-center border border-green-200">
                                                        <ShoppingCart className="h-6 w-6 text-green-500 mx-auto mb-2" />
                                                        <p className="text-sm text-green-600 font-medium">Buy Clicks</p>
                                                        <p className="text-2xl font-bold text-green-800">
                                                            {product.analytics?.buy_clicks_count || 0}
                                                        </p>
                                                    </div>
                                                    <div className="bg-emerald-50 p-4 rounded-lg text-center border border-emerald-200">
                                                        <MessageCircle className="h-6 w-6 text-emerald-500 mx-auto mb-2" />
                                                        <p className="text-sm text-emerald-600 font-medium">WhatsApp Clicks</p>
                                                        <p className="text-2xl font-bold text-emerald-800">
                                                            {product.analytics?.whatsapp_clicks_count || 0}
                                                        </p>
                                                    </div>
                                                </div>

                                                {/* Conversion Rates */}
                                                <div className="bg-gray-50 p-4 rounded-lg border">
                                                    <h4 className="text-md font-medium text-gray-800 mb-3">Conversion Rates</h4>
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                        <div className="text-center">
                                                            <p className="text-sm text-gray-600">View to Interest</p>
                                                            <p className="text-lg font-bold text-gray-800">
                                                                {product.analytics?.views_count > 0
                                                                    ? ((product.analytics?.buy_clicks_count || 0) / product.analytics.views_count * 100).toFixed(1)
                                                                    : 0}%
                                                            </p>
                                                        </div>
                                                        <div className="text-center">
                                                            <p className="text-sm text-gray-600">Interest to Contact</p>
                                                            <p className="text-lg font-bold text-gray-800">
                                                                {(product.analytics?.buy_clicks_count || 0) > 0
                                                                    ? ((product.analytics?.whatsapp_clicks_count || 0) / product.analytics.buy_clicks_count * 100).toFixed(1)
                                                                    : 0}%
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>

                                                <p className="text-xs text-emerald-600 text-center">
                                                    Analytics updated in real-time when users interact with this product
                                                </p>
                                            </div>
                                        </TabsContent>

                                        <TabsContent value="reviews" className="mt-0">
                                            <div className="space-y-4">
                                                {/* Seller Rating Summary */}
                                                <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                                                    <div className="flex items-center justify-between mb-2">
                                                        <h4 className="font-medium text-gray-800">Seller Rating Overview</h4>
                                                        <div className="flex items-center space-x-2">
                                                            <div className="flex items-center">
                                                                {renderStars(product.seller?.average_rating || 0)}
                                                            </div>
                                                            <span className="font-bold text-gray-800">
                                                                {product.seller?.average_rating ? product.seller.average_rating.toFixed(1) : 'N/A'}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                                        <div>
                                                            <span className="text-gray-600">Total Reviews: </span>
                                                            <span className="font-medium">{product.seller?.total_ratings || 0}</span>
                                                        </div>
                                                        <div>
                                                            <span className="text-gray-600">Completed Sales: </span>
                                                            <span className="font-medium">{product.seller?.completed_sales_count || 0}</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Recent Reviews */}
                                                {product.seller?.recent_ratings && product.seller.recent_ratings.length > 0 ? (
                                                    <div className="space-y-3">
                                                        <h4 className="font-medium text-gray-800">Recent Reviews</h4>
                                                        {product.seller.recent_ratings.map(review => (
                                                            <div key={review.id} className="bg-white p-4 rounded-lg border border-gray-200">
                                                                <div className="flex items-start justify-between mb-2">
                                                                    <div className="flex items-center space-x-3">
                                                                        <Avatar className="h-8 w-8">
                                                                            <AvatarFallback className="bg-emerald-200 text-emerald-800">
                                                                                {review.buyer?.name?.charAt(0) || 'U'}
                                                                            </AvatarFallback>
                                                                        </Avatar>
                                                                        <div>
                                                                            <p className="font-medium text-gray-800">
                                                                                {review.buyer?.name || 'Anonymous'}
                                                                            </p>
                                                                            <p className="text-xs text-gray-500">
                                                                                {formatDate(review.created_at)}
                                                                            </p>
                                                                        </div>
                                                                    </div>
                                                                    <div className="flex items-center">
                                                                        {renderStars(review.rating)}
                                                                    </div>
                                                                </div>
                                                                {review.comment && (
                                                                    <p className="text-gray-700 text-sm">{review.comment}</p>
                                                                )}
                                                            </div>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <div className="text-center py-8">
                                                        <MessageSquare className="h-12 w-12 text-gray-300 mx-auto mb-2" />
                                                        <p className="text-gray-500">No reviews yet for this seller</p>
                                                    </div>
                                                )}
                                            </div>
                                        </TabsContent>
                                    </CardContent>
                                </Tabs>
                            </Card>
                        </div>

                        {/* Sidebar */}
                        <div className="space-y-6">
                            {/* Main Info Card */}
                            <Card className="border-emerald-200">
                                <CardHeader className="bg-emerald-50 border-b border-emerald-200">
                                    <CardTitle className="text-emerald-800">Product Information</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4 p-6">
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-emerald-600">Price:</span>
                                        <div className="font-bold text-lg text-emerald-600">
                                            {formatPrice(product.price)}
                                        </div>
                                    </div>

                                    <Separator className="bg-emerald-200" />

                                    <div className="space-y-2">
                                        <p className="text-sm text-emerald-600">Category</p>
                                        <Badge variant="outline" className="w-full justify-center py-1 border-emerald-300 text-emerald-700">
                                            <Tag className="h-3 w-3 mr-2" />
                                            {product.category?.name || 'No Category'}
                                        </Badge>
                                    </div>

                                    <div className="space-y-2">
                                        <p className="text-sm text-emerald-600">Seller</p>
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center space-x-2">
                                                <Avatar className="h-6 w-6">
                                                    <AvatarFallback className="bg-emerald-200 text-emerald-800">
                                                        {product.seller?.name?.charAt(0) || 'S'}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <span className="text-emerald-800 text-sm">{product.seller?.name || 'Unknown'}</span>
                                            </div>
                                            {product.seller?.average_rating && (
                                                <div className="flex items-center text-xs text-yellow-600">
                                                    <Star className="h-3 w-3 fill-yellow-400 text-yellow-400 mr-1" />
                                                    {product.seller.average_rating.toFixed(1)}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <Separator className="bg-emerald-200" />

                                    <div className="space-y-2">
                                        <p className="text-sm text-emerald-600">Created</p>
                                        <div className="flex items-center space-x-2">
                                            <Calendar className="h-4 w-4 text-emerald-400" />
                                            <span className="text-sm text-emerald-700">{formatDate(product.created_at)}</span>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <p className="text-sm text-emerald-600">Last Updated</p>
                                        <div className="flex items-center space-x-2">
                                            <Calendar className="h-4 w-4 text-emerald-400" />
                                            <span className="text-sm text-emerald-700">{formatDate(product.updated_at)}</span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Actions Card */}
                            <Card className="border-emerald-200">
                                <CardHeader className="bg-emerald-50 border-b border-emerald-200">
                                    <CardTitle className="text-emerald-800">Actions</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4 p-6">
                                    <Link href={route('admin.products.edit', product.id)}>
                                        <Button className="w-full bg-emerald-600 hover:bg-emerald-700" variant="default">
                                            <Edit className="h-4 w-4 mr-2" />
                                            Edit Product
                                        </Button>
                                    </Link>

                                    <Link href={route('products.show', product.id)} target="_blank">
                                        <Button className="w-full border-emerald-300 text-emerald-700 hover:bg-emerald-50" variant="outline">
                                            <Eye className="h-4 w-4 mr-2" />
                                            View on Site
                                        </Button>
                                    </Link>

                                   
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
