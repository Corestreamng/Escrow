import { Head, useForm, Link } from '@inertiajs/react';
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout.jsx";
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectItem, SelectContent, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
    ArrowLeft, Save, Package, DollarSign, Tag, User,
    ExternalLink, Image, AlertCircle, CheckCircle, X
} from 'lucide-react';
import { useEffect, useState } from 'react';

export default function EditProduct({ product, categories = [], subcategories = [], sellers }) {
    const [availableSubcategories, setAvailableSubcategories] = useState([]);
    const [loadingSubcategories, setLoadingSubcategories] = useState(false);
    const [selectedSellerProfile, setSelectedSellerProfile] = useState(null);

    const { data, setData, patch, processing, errors } = useForm({
        title: product.title || '',
        description: product.description || '',
        price: product.price?.toString() || '',
        seller_id: product.seller_id?.toString() || '',
        category_id: product.category_id?.toString() || '',
        subcategory_id: product.subcategory_id?.toString() || '',
        is_active: product.is_active ?? true,
        tags: product.tags || [],
    });

    // Set selected seller profile on mount and when seller changes
    useEffect(() => {
        if (data.seller_id) {
            const seller = sellers.find(s => s.id.toString() === data.seller_id);
            if (seller?.profile) {
                setSelectedSellerProfile(seller.profile);
                // Lock category and subcategory to seller profile values
                if (seller.profile.category_id) {
                    setData(prev => ({
                        ...prev,
                        category_id: seller.profile.category_id.toString(),
                        subcategory_id: seller.profile.subcategory_id?.toString() || ''
                    }));

                    // Set available subcategories for this category
                    const categorySubcategories = subcategories.filter(
                        sub => sub.category_id.toString() === seller.profile.category_id.toString()
                    );
                    setAvailableSubcategories(categorySubcategories);
                }
            } else {
                setSelectedSellerProfile(null);
            }
        } else {
            setSelectedSellerProfile(null);
        }
    }, [data.seller_id, sellers, subcategories]);

    // Initialize on component mount
    useEffect(() => {
        if (product.seller_id) {
            const seller = sellers.find(s => s.id === product.seller_id);
            if (seller?.profile) {
                setSelectedSellerProfile(seller.profile);
            }
        }
    }, [sellers]);

    // Load subcategories when category changes (only if no seller profile)
    useEffect(() => {
        if (!selectedSellerProfile && data.category_id) {
            const categorySubcategories = subcategories.filter(
                sub => sub.category_id.toString() === data.category_id.toString()
            );
            setAvailableSubcategories(categorySubcategories);

            // Reset subcategory if it doesn't belong to the new category
            if (data.subcategory_id && !categorySubcategories.some(sub => sub.id.toString() === data.subcategory_id)) {
                setData('subcategory_id', '');
            }
        } else if (!selectedSellerProfile && !data.category_id) {
            setAvailableSubcategories([]);
            setData('subcategory_id', '');
        }
    }, [data.category_id, selectedSellerProfile]);

    // Initialize subcategories on component mount (only if no seller profile)
    useEffect(() => {
        if (!selectedSellerProfile && product.category_id) {
            const categorySubcategories = subcategories.filter(
                sub => sub.category_id.toString() === product.category_id.toString()
            );
            setAvailableSubcategories(categorySubcategories);
        }
    }, [selectedSellerProfile]);

    const handleSubmit = (e) => {
        e.preventDefault();

        // Client-side validation
        const requiredFields = {
            title: 'Product title is required',
            description: 'Product description is required',
            price: 'Product price is required',
            seller_id: 'Seller is required',
            category_id: 'Category is required',
            subcategory_id: 'Subcategory is required'
        };

        const validationErrors = {};

        // Check required fields
        Object.keys(requiredFields).forEach(field => {
            if (!data[field] || (typeof data[field] === 'string' && data[field].trim() === '')) {
                validationErrors[field] = requiredFields[field];
            }
        });

        // Check if product has an image (either existing or newly uploaded)
        if (!product.image) {
            validationErrors.image = 'Product image is required - please contact the seller to add an image';
        }

        // Check price is a valid number
        if (data.price && (isNaN(parseFloat(data.price)) || parseFloat(data.price) < 0)) {
            validationErrors.price = 'Price must be a valid positive number';
        }

        // If there are validation errors, show them and don't submit
        if (Object.keys(validationErrors).length > 0) {
            const errorMessage = Object.values(validationErrors).join('\n');
            alert(`Please fix the following errors:\n\n${errorMessage}`);
            return;
        }

        patch(route('admin.products.update', product.id));
    };

    const handleTagAdd = (newTag) => {
        if (newTag && !data.tags.includes(newTag)) {
            setData('tags', [...data.tags, newTag]);
        }
    };

    const handleTagRemove = (tagToRemove) => {
        setData('tags', data.tags.filter(tag => tag !== tagToRemove));
    };

    return (
        <AuthenticatedLayout>
            <Head title="Edit Product" />

            <div className="max-w-4xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <Link href={route('admin.products')}>
                            <Button variant="ghost" size="sm">
                                <ArrowLeft className="h-4 w-4 mr-2" />
                                Back to Products
                            </Button>
                        </Link>
                        <Separator orientation="vertical" className="h-6" />
                        <div className="flex items-center space-x-3">
                            <div className="p-2 bg-purple-100 rounded-lg">
                                <Package className="h-6 w-6 text-purple-600" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">Edit Product</h1>
                                <p className="text-sm text-gray-500">Update product information</p>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center space-x-2">
                        <Badge variant={product.is_active ? 'default' : 'secondary'}>
                            {product.is_active ? (
                                <CheckCircle className="h-3 w-3 mr-1" />
                            ) : (
                                <AlertCircle className="h-3 w-3 mr-1" />
                            )}
                            {product.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                    </div>
                </div>

                {/* Main Form */}
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Main Content */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* Seller Profile Info */}
                            {selectedSellerProfile && (
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center space-x-2">
                                            <User className="h-5 w-5" />
                                            <span>Seller Profile Information</span>
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <Alert>
                                            <AlertCircle className="h-4 w-4" />
                                            <AlertDescription>
                                                Seller's profile category and subcategory are locked and cannot be changed from admin panel.
                                                <div className="mt-2 space-y-1">
                                                    <p><strong>Business:</strong> {selectedSellerProfile.business_name}</p>
                                                    <p><strong>Category:</strong> {categories.find(c => c.id === selectedSellerProfile.category_id)?.name || 'Not set'}</p>
                                                    {selectedSellerProfile.subcategory_id && (
                                                        <p><strong>Subcategory:</strong> {subcategories.find(s => s.id === selectedSellerProfile.subcategory_id)?.name || 'Not set'}</p>
                                                    )}
                                                </div>
                                                {!selectedSellerProfile.is_approved && (
                                                    <span className="text-red-600 block mt-2">
                                                        ⚠️ This seller is not yet approved
                                                    </span>
                                                )}
                                            </AlertDescription>
                                        </Alert>
                                    </CardContent>
                                </Card>
                            )}

                            {/* Basic Information */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center space-x-2">
                                        <Package className="h-5 w-5" />
                                        <span>Basic Information</span>
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="title">Product Title</Label>
                                        <Input
                                            id="title"
                                            value={data.title}
                                            onChange={e => setData('title', e.target.value)}
                                            placeholder="Enter product title"
                                            className={errors.title ? 'border-red-500' : ''}
                                        />
                                        {errors.title && (
                                            <p className="text-sm text-red-500">{errors.title}</p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="description">Description</Label>
                                        <Textarea
                                            id="description"
                                            value={data.description}
                                            onChange={e => setData('description', e.target.value)}
                                            placeholder="Describe your product..."
                                            rows={4}
                                            className={errors.description ? 'border-red-500' : ''}
                                        />
                                        {errors.description && (
                                            <p className="text-sm text-red-500">{errors.description}</p>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="price" className="flex items-center">
                                                ₦ Price
                                            </Label>
                                            <Input
                                                id="price"
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                value={data.price}
                                                onChange={e => setData('price', e.target.value)}
                                                placeholder="0.00"
                                                className={errors.price ? 'border-red-500' : ''}
                                            />
                                            {errors.price && (
                                                <p className="text-sm text-red-500">{errors.price}</p>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label className="flex items-center">
                                                <Tag className="h-3 w-3 mr-1" />
                                                Category *
                                                {selectedSellerProfile?.category_id && (
                                                    <span className="ml-1 text-xs text-gray-500">(Locked - From Seller Profile)</span>
                                                )}
                                            </Label>
                                            <Select
                                                value={data.category_id}
                                                onValueChange={val => setData('category_id', val)}
                                                disabled={!!selectedSellerProfile?.category_id}
                                            >
                                                <SelectTrigger className={errors.category_id ? 'border-red-500' : ''}>
                                                    <SelectValue placeholder="Select category" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {categories.map(category => (
                                                        <SelectItem key={category.id} value={category.id.toString()}>
                                                            {category.name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            {errors.category_id && (
                                                <p className="text-sm text-red-500">{errors.category_id}</p>
                                            )}
                                            {selectedSellerProfile?.category_id && (
                                                <p className="text-xs text-blue-600">
                                                    🔒 Category is locked and set from seller's business profile
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Subcategory Selection */}
                                    <div className="space-y-2">
                                        <Label htmlFor="subcategory_id">
                                            Subcategory *
                                            {selectedSellerProfile?.subcategory_id && (
                                                <span className="ml-1 text-xs text-gray-500">(Locked - From Seller Profile)</span>
                                            )}
                                        </Label>
                                        <Select
                                            value={data.subcategory_id}
                                            onValueChange={val => setData('subcategory_id', val)}
                                            disabled={loadingSubcategories || !data.category_id || !!selectedSellerProfile?.subcategory_id}
                                        >
                                            <SelectTrigger className={errors.subcategory_id ? 'border-red-500' : ''}>
                                                <SelectValue placeholder={
                                                    !data.category_id
                                                        ? "Select category first"
                                                        : loadingSubcategories
                                                            ? "Loading subcategories..."
                                                            : availableSubcategories.length > 0
                                                                ? "Select a subcategory"
                                                                : "No subcategories available"
                                                } />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {availableSubcategories.map(subcategory => (
                                                    <SelectItem key={subcategory.id} value={subcategory.id.toString()}>
                                                        {subcategory.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {errors.subcategory_id && (
                                            <p className="text-sm text-red-500">{errors.subcategory_id}</p>
                                        )}
                                        <p className="text-xs text-gray-500">
                                            {selectedSellerProfile?.subcategory_id
                                                ? "🔒 Subcategory is locked and set from seller's business profile"
                                                : selectedSellerProfile?.category_id && !selectedSellerProfile.subcategory_id
                                                    ? "⚠️ Seller hasn't set a subcategory in their profile - this is required"
                                                    : "Choose a subcategory - this field is required"
                                            }
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Tags */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center space-x-2">
                                        <Tag className="h-5 w-5" />
                                        <span>Tags</span>
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex flex-wrap gap-2">
                                        {data.tags.map((tag, index) => (
                                            <Badge key={index} variant="secondary" className="flex items-center space-x-1">
                                                <span>{tag}</span>
                                                <button
                                                    type="button"
                                                    onClick={() => handleTagRemove(tag)}
                                                    className="ml-1 hover:text-red-500"
                                                >
                                                    <X className="h-3 w-3" />
                                                </button>
                                            </Badge>
                                        ))}
                                    </div>
                                    <Input
                                        placeholder="Add a tag and press Enter"
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault();
                                                handleTagAdd(e.target.value.trim());
                                                e.target.value = '';
                                            }
                                        }}
                                    />
                                </CardContent>
                            </Card>
                        </div>

                        {/* Sidebar */}
                        <div className="space-y-6">
                            {/* Product Settings */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>Settings</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="seller" className="flex items-center">
                                            <User className="h-3 w-3 mr-1" />
                                            Seller
                                        </Label>
                                        <Select
                                            value={data.seller_id}
                                            onValueChange={val => setData('seller_id', val)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select seller" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {sellers.map(seller => (
                                                    <SelectItem key={seller.id} value={seller.id}>
                                                        {seller.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {errors.seller_id && (
                                            <p className="text-sm text-red-500">{errors.seller_id}</p>
                                        )}
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <Label htmlFor="is_active" className="flex items-center">
                                            <CheckCircle className="h-3 w-3 mr-1" />
                                            Active Status
                                        </Label>
                                        <Switch
                                            id="is_active"
                                            checked={data.is_active}
                                            onCheckedChange={checked => setData('is_active', checked)}
                                        />
                                    </div>
                                    <p className="text-xs text-gray-500">
                                        Active products are visible to customers
                                    </p>
                                </CardContent>
                            </Card>

                            {/* Contact Information */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center space-x-2">
                                        <ExternalLink className="h-5 w-5" />
                                        <span>Contact Information</span>
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <Alert>
                                        <AlertCircle className="h-4 w-4" />
                                        <AlertDescription>
                                            Customer contact will be handled through the seller's WhatsApp number from their profile.
                                        </AlertDescription>
                                    </Alert>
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
                                    <div className="space-y-4">
                                        {product.image ? (
                                            <div className="relative">
                                                <img
                                                    src={`/storage/${product.image}`}
                                                    alt={product.title}
                                                    className="w-full h-48 object-cover rounded-lg"
                                                />
                                                <Badge className="absolute top-2 right-2">
                                                    Current Image
                                                </Badge>
                                            </div>
                                        ) : (
                                            <div className="w-full h-48 bg-red-50 border-2 border-red-200 rounded-lg flex items-center justify-center">
                                                <div className="text-center">
                                                    <AlertCircle className="h-12 w-12 text-red-400 mx-auto mb-2" />
                                                    <p className="text-sm text-red-600 font-medium">No image uploaded</p>
                                                    <p className="text-xs text-red-500">Product image is required</p>
                                                </div>
                                            </div>
                                        )}
                                        <Alert variant={product.image ? "default" : "destructive"}>
                                            <AlertCircle className="h-4 w-4" />
                                            <AlertDescription>
                                                {product.image
                                                    ? "Image editing is not available in admin panel. Contact the seller to update images."
                                                    : "⚠️ This product has no image. Contact the seller to add an image before making it active."
                                                }
                                            </AlertDescription>
                                        </Alert>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center justify-between border-t pt-6">
                        <div className="flex items-center space-x-2">
                            <Link href={route('admin.products')}>
                                <Button type="button" variant="outline">
                                    Cancel
                                </Button>
                            </Link>
                        </div>
                        <div className="flex items-center space-x-3">
                            <Button
                                type="submit"
                                disabled={processing || !product.image}
                                className="flex items-center space-x-2"
                            >
                                <Save className="h-4 w-4" />
                                <span>{processing ? 'Updating...' : 'Update Product'}</span>
                            </Button>
                            {!product.image && (
                                <p className="text-xs text-red-500 mt-1">
                                    ⚠️ Cannot update product without an image
                                </p>
                            )}
                        </div>
                    </div>
                </form>
            </div>
        </AuthenticatedLayout>
    );
}
