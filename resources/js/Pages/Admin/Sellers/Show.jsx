import { Head, Link } from '@inertiajs/react';
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout.jsx";
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card.jsx';
import { Button } from '@/components/ui/button.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import { Separator } from '@/components/ui/separator.jsx';
import { Avatar, AvatarFallback } from '@/components/ui/avatar.jsx';
import {
    ArrowLeft, Package, Edit, User, CheckCircle, XCircle,
    DollarSign, Calendar, Star, Eye, MessageSquare, TrendingUp,
    BarChart2, ShoppingCart, Phone, Mail, MapPin
} from 'lucide-react';

export default function SellerShow({ seller }) {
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
            <Head title={`Seller: ${seller.name}`} />

            <div className="min-h-screen bg-emerald-50">
                <div className="max-w-7xl mx-auto space-y-6 p-6">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div className="flex items-center space-x-3">
                            <Link href={route('admin.sellers')}>
                                <Button variant="ghost" size="sm" className="text-emerald-700 hover:bg-emerald-100">
                                    <ArrowLeft className="h-4 w-4 mr-2" />
                                    Back to Sellers
                                </Button>
                            </Link>
                            <Separator orientation="vertical" className="h-6 hidden sm:block" />
                            <div>
                                <h1 className="text-2xl font-bold text-emerald-800">{seller.name}</h1>
                                <p className="text-sm text-emerald-600">Seller ID: {seller.id}</p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-2">
                            <Badge variant={seller.is_active ? 'default' : 'secondary'}
                                className={seller.is_active ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : ''}>
                                {seller.is_active ? (
                                    <CheckCircle className="h-3 w-3 mr-1" />
                                ) : (
                                    <XCircle className="h-3 w-3 mr-1" />
                                )}
                                {seller.is_active ? 'Active' : 'Inactive'}
                            </Badge>
                            <Link href={route('admin.users.edit', seller.id)}>
                                <Button variant="outline" size="sm" className="border-emerald-300 text-emerald-700 hover:bg-emerald-50">
                                    <Edit className="h-4 w-4 mr-2" />
                                    Edit User
                                </Button>
                            </Link>
                        </div>
                    </div>

                    {/* Stats Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <Card className="border-emerald-200">
                            <CardContent className="p-6">
                                <div className="flex items-center">
                                    <div className="flex-shrink-0">
                                        <Package className="h-8 w-8 text-emerald-600" />
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm font-medium text-gray-500">Products</p>
                                        <p className="text-2xl font-semibold text-gray-900">{seller.products?.length || 0}</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="border-emerald-200">
                            <CardContent className="p-6">
                                <div className="flex items-center">
                                    <div className="flex-shrink-0">
                                        <TrendingUp className="h-8 w-8 text-blue-600" />
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm font-medium text-gray-500">Total Buy Clicks</p>
                                        <p className="text-2xl font-semibold text-gray-900">{seller.sales_summary?.total_sales || 0}</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="border-emerald-200">
                            <CardContent className="p-6">
                                <div className="flex items-center">
                                    <div className="flex-shrink-0">
                                        <DollarSign className="h-8 w-8 text-green-600" />
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm font-medium text-gray-500">Revenue</p>
                                        <p className="text-2xl font-semibold text-gray-900">
                                            {formatPrice(seller.sales_summary?.total_revenue || 0)}
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                       
                    </div>

                    {/* Main Content */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Seller Info */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* Detail Tabs */}
                            <Card className="border-emerald-200">
                                <CardHeader className="bg-emerald-50 border-b border-emerald-200">
                                    <CardTitle className="flex items-center space-x-2">
                                        <Package className="h-5 w-5" />
                                        <span>Products ({seller.products?.length || 0}/3)</span>
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="p-6">
                                    <div className="space-y-6">
                                        {/* Seller Overview */}
                                        <div className="bg-emerald-50 p-4 rounded-lg border border-emerald-200">
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div>
                                                    <h4 className="font-semibold text-emerald-800 mb-2">Seller Details</h4>
                                                    <div className="space-y-2 text-sm">
                                                        <p><span className="font-medium text-gray-600">Email:</span> {seller.email}</p>
                                                        <p><span className="font-medium text-gray-600">Phone:</span> {seller.profile?.phone || 'Not provided'}</p>
                                                        <p>
                                                            <span className="font-medium text-gray-600">WhatsApp:</span>{' '}
                                                            {seller.profile?.whatsapp_number || seller.profile?.phone ? (
                                                                <a
                                                                    href={`https://wa.me/${seller.profile?.whatsapp_number || seller.profile?.phone}`}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="text-emerald-700 underline hover:text-emerald-900"
                                                                >
                                                                    {seller.profile?.whatsapp_number || seller.profile?.phone}
                                                                </a>
                                                            ) : (
                                                                'Not provided'
                                                            )}
                                                        </p>
                                                        <p><span className="font-medium text-gray-600">Category:</span> {seller.profile?.category?.name || 'Not specified'}</p>
                                                        <p><span className="font-medium text-gray-600">Sub Category:</span> {seller.profile?.subcategory?.name || 'Not specified'}</p>
                                                        <p><span className="font-medium text-gray-600">Postal Code:</span> {seller.profile?.postal_code || 'Not provided'}</p>
                                                    </div>
                                                </div>
                                                <div>
                                                    <h4 className="font-semibold text-emerald-800 mb-2">Business Summary</h4>
                                                    <div className="space-y-2 text-sm">
                                                        <p><span className="font-medium text-gray-600">Total Products:</span> {seller.products?.length || 0} / 3</p>
                                                        <p><span className="font-medium text-gray-600">Active Products:</span> {seller.products?.filter(p => p.is_active).length || 0}</p>
                                                        <p><span className="font-medium text-gray-600">Member Since:</span> {formatDate(seller.created_at)}</p>
                                                        <p><span className="font-medium text-gray-600">Status:</span>
                                                            <Badge variant={seller.is_active ? 'default' : 'secondary'} className="ml-2">
                                                                {seller.is_active ? 'Active' : 'Inactive'}
                                                            </Badge>
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Products List */}
                                        <div>
                                            <h4 className="font-semibold text-gray-800 mb-4">Product Inventory ({seller.products?.length || 0}/3)</h4>

                                            {seller.products && seller.products.length > 0 ? (
                                                <div className="space-y-6">
                                                    {seller.products.map((product, index) => (
                                                        <div key={product.id} className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
                                                            {/* Product Header */}
                                                            <div className="flex items-start justify-between mb-4">
                                                                <div className="flex items-center space-x-3">
                                                                    <div className="bg-emerald-100 text-emerald-800 rounded-full w-8 h-8 flex items-center justify-center font-semibold">
                                                                        {index + 1}
                                                                    </div>
                                                                    <div>
                                                                        <h5 className="text-lg font-semibold text-gray-900">
                                                                            Product {index + 1}: {product.title}
                                                                        </h5>
                                                                        <div className="flex items-center space-x-2 mt-1">
                                                                            <Badge variant={product.is_active ? 'default' : 'secondary'}>
                                                                                {product.is_active ? 'Active' : 'Inactive'}
                                                                            </Badge>
                                                                            <Badge variant="outline">
                                                                                ID: {product.id}
                                                                            </Badge>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                                <div className="text-right">
                                                                    <p className="text-2xl font-bold text-emerald-600">
                                                                        {formatPrice(product.price)}
                                                                    </p>
                                                                    <p className="text-sm text-gray-500">
                                                                        {product.sales_count || 0} Buy Clicks
                                                                    </p>
                                                                </div>
                                                            </div>

                                                            {/* Product Details Grid */}
                                                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                                                {/* Left Column - Product Info */}
                                                                <div className="space-y-4">
                                                                    <div>
                                                                        <h6 className="font-medium text-gray-700 mb-2">Product Description</h6>
                                                                        <p className="text-gray-600 text-sm leading-relaxed bg-gray-50 p-3 rounded-lg">
                                                                            {product.description || 'No description provided'}
                                                                        </p>
                                                                    </div>

                                                                    {product.tags && product.tags.length > 0 && (
                                                                        <div>
                                                                            <h6 className="font-medium text-gray-700 mb-2">Tags</h6>
                                                                            <div className="flex flex-wrap gap-2">
                                                                                {product.tags.map((tag, tagIndex) => (
                                                                                    <Badge key={tagIndex} variant="secondary" className="text-xs">
                                                                                        {tag}
                                                                                    </Badge>
                                                                                ))}
                                                                            </div>
                                                                        </div>
                                                                    )}
                                                                </div>

                                                                {/* Right Column - Category & Image */}
                                                                <div className="space-y-4">
                                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                                        <div>
                                                                            <h6 className="font-medium text-gray-700 mb-2">Category</h6>
                                                                            <Badge variant="outline" className="w-full justify-center p-2">
                                                                                {product.category?.name || 'No Category'}
                                                                            </Badge>
                                                                        </div>

                                                                        <div>
                                                                            <h6 className="font-medium text-gray-700 mb-2">Sub Category</h6>
                                                                            <Badge variant="outline" className="w-full justify-center p-2">
                                                                                {product.subcategory?.name || 'No Subcategory'}
                                                                            </Badge>
                                                                        </div>
                                                                    </div>

                                                                    {/* Product Image */}
                                                                    <div>
                                                                        <h6 className="font-medium text-gray-700 mb-2">Product Image</h6>
                                                                        <div className="bg-gray-100 rounded-lg overflow-hidden">
                                                                            {product.image ? (
                                                                                <img
                                                                                    src={`/storage/${product.image}`}
                                                                                    alt={product.title}
                                                                                    className="w-full h-48 object-cover"
                                                                                />
                                                                            ) : (
                                                                                <div className="w-full h-48 flex items-center justify-center text-gray-400">
                                                                                    <div className="text-center">
                                                                                        <Package className="h-12 w-12 mx-auto mb-2" />
                                                                                        <p className="text-sm">No image</p>
                                                                                    </div>
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            {/* Product Actions */}
                                                            <div className="flex items-center justify-end space-x-2 mt-6 pt-4 border-t border-gray-200">
                                                                <Link href={route('admin.products.show', product.id)}>
                                                                    <Button variant="outline" size="sm">
                                                                        <Eye className="h-4 w-4 mr-2" />
                                                                        View Details
                                                                    </Button>
                                                                </Link>
                                                                <Link href={route('admin.products.edit', product.id)}>
                                                                    <Button variant="outline" size="sm">
                                                                        <Edit className="h-4 w-4 mr-2" />
                                                                        Edit Product
                                                                    </Button>
                                                                </Link>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
                                                    <Package className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                                                    <h4 className="text-lg font-medium text-gray-900 mb-2">No Products Yet</h4>
                                                    <p className="text-gray-500 mb-4">This seller hasn't created any products.</p>
                                                    <p className="text-sm text-gray-400">Sellers can create up to 3 products maximum.</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Sidebar */}
                        <div className="space-y-6">
                            {/* Seller Info Card */}
                            <Card className="border-emerald-200">
                                <CardHeader className="bg-emerald-50 border-b border-emerald-200">
                                    <CardTitle className="text-emerald-800">Seller Information</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4 p-6">
                                    <div className="text-center">
                                        <Avatar className="h-16 w-16 mx-auto mb-3">
                                            <AvatarFallback className="bg-emerald-200 text-emerald-800 text-lg">
                                                {seller.name?.charAt(0) || 'S'}
                                            </AvatarFallback>
                                        </Avatar>
                                        <h3 className="font-medium text-gray-900">{seller.name}</h3>
                                        <p className="text-sm text-gray-500">{seller.email}</p>
                                    </div>

                                    <Separator className="bg-emerald-200" />

                                    <div className="space-y-3">
                                        {seller.profile?.phone && (
                                            <div className="flex items-center space-x-2">
                                                <Phone className="h-4 w-4 text-emerald-400" />
                                                <span className="text-sm text-gray-700">{seller.profile.phone}</span>
                                            </div>
                                        )}

                                        <div className="flex items-center space-x-2">
                                            <Mail className="h-4 w-4 text-emerald-400" />
                                            <span className="text-sm text-gray-700">{seller.email}</span>
                                        </div>

                                        {seller.profile?.postal_code && (
                                            <div className="flex items-center space-x-2">
                                                <MapPin className="h-4 w-4 text-emerald-400" />
                                                <span className="text-sm text-gray-700">Postal Code: {seller.profile.postal_code}</span>
                                            </div>
                                        )}

                                        <div className="flex items-center space-x-2">
                                            <Calendar className="h-4 w-4 text-emerald-400" />
                                            <span className="text-sm text-gray-700">
                                                Joined {formatDate(seller.created_at)}
                                            </span>
                                        </div>
                                    </div>

                                    {seller.profile?.what_they_sell && (
                                        <>
                                            <Separator className="bg-emerald-200" />
                                            <div>
                                                <h4 className="text-sm font-medium text-emerald-800 mb-2">What they sell</h4>
                                                <p className="text-sm text-gray-700">{seller.profile.what_they_sell}</p>
                                            </div>
                                        </>
                                    )}
                                </CardContent>
                            </Card>

                            {/* Actions Card */}
                            <Card className="border-emerald-200">
                                <CardHeader className="bg-emerald-50 border-b border-emerald-200">
                                    <CardTitle className="text-emerald-800">Actions</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4 p-6">
                                    <Link href={route('admin.users.edit', seller.id)}>
                                        <Button className="w-full bg-emerald-600 hover:bg-emerald-700" variant="default">
                                            <Edit className="h-4 w-4 mr-2" />
                                            Edit User
                                        </Button>
                                    </Link>

                                    <Link
                                        href={route('admin.sellers.toggle-status', seller.id)}
                                        method="patch"
                                        as="button"
                                        className="w-full"
                                    >
                                        <Button
                                            className={`w-full ${seller.is_active
                                                ? 'border-red-300 text-red-700 hover:bg-red-50'
                                                : 'border-green-300 text-green-700 hover:bg-green-50'
                                                }`}
                                            variant="outline"
                                        >
                                            {seller.is_active ? (
                                                <XCircle className="h-4 w-4 mr-2" />
                                            ) : (
                                                <CheckCircle className="h-4 w-4 mr-2" />
                                            )}
                                            {seller.is_active ? 'Deactivate Seller' : 'Activate Seller'}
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
