import { Head, Link } from '@inertiajs/react';
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout.jsx";
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card.jsx';
import { Button } from '@/components/ui/button.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import { Separator } from '@/components/ui/separator.jsx';
import {
  ArrowLeft, Edit, Package, DollarSign, Tag, User,
  ExternalLink, Image, CheckCircle, XCircle, Calendar,
  Eye, MessageCircle
} from 'lucide-react';

export default function ViewProduct({ product }) {
    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatPrice = (price) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(price);
    };

    return (
        <AuthenticatedLayout>
            <Head title={`View ${product.title}`} />

            <div className="max-w-4xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <Link href={route('products.seller.index')}>
                            <Button variant="ghost" size="sm">
                                <ArrowLeft className="h-4 w-4 mr-2" />
                                Back to Products
                            </Button>
                        </Link>
                        <Separator orientation="vertical" className="h-6" />
                        <div className="flex items-center space-x-3">
                            <div className="p-2 bg-blue-100 rounded-lg">
                                <Package className="h-6 w-6 text-blue-600" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">{product.title}</h1>
                                <p className="text-sm text-gray-500">Product Details</p>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center space-x-3">
                        <Link href={route('products.edit', product.id)}>
                            <Button>
                                <Edit className="h-4 w-4 mr-2" />
                                Edit Product
                            </Button>
                        </Link>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Product Information */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center space-x-2">
                                    <Package className="h-5 w-5" />
                                    <span>Product Information</span>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="space-y-3">
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Title</label>
                                        <p className="text-lg font-semibold text-gray-900">{product.title}</p>
                                    </div>

                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Description</label>
                                        <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                                            {product.description}
                                        </p>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-sm font-medium text-gray-500 flex items-center">
                                                <DollarSign className="h-3 w-3 mr-1" />
                                                Price
                                            </label>
                                            <p className="text-2xl font-bold text-green-600">
                                                {formatPrice(product.price)}
                                            </p>
                                        </div>

                                        <div>
                                            <label className="text-sm font-medium text-gray-500 flex items-center">
                                                <Tag className="h-3 w-3 mr-1" />
                                                Category
                                            </label>
                                            <Badge variant="outline" className="mt-1">
                                                {product.category.name}
                                            </Badge>
                                        </div>
                                    </div>

                                    {product.whatsapp_link && (
                                        <div>
                                            <label className="text-sm font-medium text-gray-500 flex items-center">
                                                <MessageCircle className="h-3 w-3 mr-1" />
                                                WhatsApp Contact
                                            </label>
                                            <a
                                                href={product.whatsapp_link}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center text-green-600 hover:text-green-700 mt-1"
                                            >
                                                <ExternalLink className="h-4 w-4 mr-1" />
                                                Contact via WhatsApp
                                            </a>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Tags */}
                        {product.tags && product.tags.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center space-x-2">
                                        <Tag className="h-5 w-5" />
                                        <span>Tags</span>
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex flex-wrap gap-2">
                                        {product.tags.map((tag, index) => (
                                            <Badge key={index} variant="secondary">
                                                {tag}
                                            </Badge>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {/* Product Metadata */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center space-x-2">
                                    <Calendar className="h-5 w-5" />
                                    <span>Product History</span>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Created</label>
                                        <p className="text-gray-900">{formatDate(product.created_at)}</p>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Last Updated</label>
                                        <p className="text-gray-900">{formatDate(product.updated_at)}</p>
                                    </div>
                                </div>

                                {product.seller && (
                                    <div>
                                        <label className="text-sm font-medium text-gray-500 flex items-center">
                                            <User className="h-3 w-3 mr-1" />
                                            Seller
                                        </label>
                                        <p className="text-gray-900">{product.seller.name}</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Status */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Status</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="flex items-center space-x-3">
                                    {product.is_active ? (
                                        <>
                                            <CheckCircle className="h-5 w-5 text-green-500" />
                                            <div>
                                                <p className="font-medium text-green-700">Active</p>
                                                <p className="text-sm text-green-600">Visible to customers</p>
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <XCircle className="h-5 w-5 text-red-500" />
                                            <div>
                                                <p className="font-medium text-red-700">Inactive</p>
                                                <p className="text-sm text-red-600">Hidden from customers</p>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Product Image */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center space-x-2">
                                    <Image className="h-5 w-5" />
                                    <span>Product Image</span>
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {product.image ? (
                                    <div className="space-y-3">
                                        <div className="relative">
                                            <img
                                                src={`/storage/${product.image}`}
                                                alt={product.title}
                                                className="w-full h-64 object-cover rounded-lg border"
                                            />
                                        </div>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="w-full"
                                            onClick={() => window.open(`/storage/${product.image}`, '_blank')}
                                        >
                                            <Eye className="h-4 w-4 mr-2" />
                                            View Full Size
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="text-center py-8 text-gray-500">
                                        <Image className="h-12 w-12 mx-auto mb-2 text-gray-300" />
                                        <p className="text-sm">No image uploaded</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Quick Actions */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Quick Actions</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <Link href={route('products.edit', product.id)}>
                                    <Button className="w-full">
                                        <Edit className="h-4 w-4 mr-2" />
                                        Edit Product
                                    </Button>
                                </Link>

                                <Link href={route('products.show', product.id)} target="_blank">
                                    <Button variant="outline" className="w-full">
                                        <Eye className="h-4 w-4 mr-2" />
                                        View as Customer
                                    </Button>
                                </Link>

                                {product.whatsapp_link && (
                                    <a href={product.whatsapp_link} target="_blank" rel="noopener noreferrer">
                                        <Button variant="outline" className="w-full">
                                            <MessageCircle className="h-4 w-4 mr-2" />
                                            Test WhatsApp Link
                                        </Button>
                                    </a>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
