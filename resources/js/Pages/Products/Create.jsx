import { Head, useForm, Link } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout.jsx";
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card.jsx';
import { Button } from '@/components/ui/button.jsx';
import { Input } from '@/components/ui/input.jsx';
import { Label } from '@/components/ui/label.jsx';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectItem, SelectContent, SelectTrigger, SelectValue } from '@/components/ui/select.jsx';
import { Switch } from '@/components/ui/switch.jsx';
import { Separator } from '@/components/ui/separator.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import {
    ArrowLeft, Save, Package, DollarSign, Tag, User,
    ExternalLink, Image, CheckCircle, X, Upload, AlertCircle
} from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert.jsx";

export default function CreateProduct({ categories, subcategories = [], currentProductCount = 0, maxProductLimit = 3, sellerProfile = null }) {
    const [availableSubcategories, setAvailableSubcategories] = useState(subcategories);
    const [loadingSubcategories, setLoadingSubcategories] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        title: '',
        description: '',
        price: '',
        category_id: sellerProfile?.category_id?.toString() || '',
        subcategory_id: sellerProfile?.subcategory_id?.toString() || '',
        is_active: true,
        tags: [],
        image: null
    });

    // Initialize subcategories based on seller profile or selected category
    useEffect(() => {
        if (sellerProfile?.category_id) {
            // For sellers, subcategories are already filtered by their profile category
            setAvailableSubcategories(subcategories);
        } else if (data.category_id) {
            // For admins, load subcategories dynamically
            loadSubcategoriesByCategory(data.category_id);
        } else {
            setAvailableSubcategories([]);
            setData('subcategory_id', '');
        }
    }, [data.category_id, sellerProfile]);

    // Load subcategories when category changes
    useEffect(() => {
        if (data.category_id) {
            loadSubcategoriesByCategory(data.category_id);
        } else {
            setAvailableSubcategories([]);
            setData('subcategory_id', '');
        }
    }, [data.category_id]);

    const loadSubcategoriesByCategory = async (categoryId) => {
        setLoadingSubcategories(true);
        try {
            const response = await fetch(`/seller/categories/${categoryId}/subcategories`);
            const subcategoriesData = await response.json();
            setAvailableSubcategories(subcategoriesData);
        } catch (error) {
            console.error('Error loading subcategories:', error);
            setAvailableSubcategories([]);
        } finally {
            setLoadingSubcategories(false);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        // Client-side validation
        const requiredFields = {
            title: 'Product title is required',
            description: 'Product description is required',
            price: 'Product price is required',
            category_id: 'Category is required',
            subcategory_id: 'Subcategory is required',
            image: 'Product image is required'
        };

        const validationErrors = {};

        // Check required fields
        Object.keys(requiredFields).forEach(field => {
            if (!data[field] || (typeof data[field] === 'string' && data[field].trim() === '')) {
                validationErrors[field] = requiredFields[field];
            }
        });

        // Check price is a valid number
        if (data.price && (isNaN(parseFloat(data.price)) || parseFloat(data.price) < 0)) {
            validationErrors.price = 'Price must be a valid positive number';
        }

        // If there are validation errors, show them and don't submit
        if (Object.keys(validationErrors).length > 0) {
            // Create a visual error display
            const errorMessage = Object.values(validationErrors).join('\n');
            alert(`Please fix the following errors:\n\n${errorMessage}`);
            return;
        }

        post(route('products.store'), {
            forceFormData: true
        });
    };

    const handleTagAdd = (newTag) => {
        if (newTag && !data.tags.includes(newTag)) {
            setData('tags', [...data.tags, newTag]);
        }
    };

    const handleTagRemove = (tagToRemove) => {
        setData('tags', data.tags.filter(tag => tag !== tagToRemove));
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Check file size (10MB = 10485760 bytes)
            if (file.size > 10485760) {
                alert('Image file is too large. Maximum size allowed is 10MB.');
                e.target.value = ''; // Clear the input
                return;
            }

            // Check file type
            const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/gif'];
            if (!allowedTypes.includes(file.type)) {
                alert('Invalid file type. Only JPEG, PNG, JPG, and GIF images are allowed.');
                e.target.value = ''; // Clear the input
                return;
            }

            setData('image', file);
        }
    };

    return (
        <AuthenticatedLayout>
            <Head title="Create New Product" />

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
                            <div className="p-2 bg-green-100 rounded-lg">
                                <Package className="h-6 w-6 text-green-600" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">Create New Product</h1>
                                <p className="text-sm text-gray-500">Add a new product to your inventory</p>
                            </div>
                        </div>
                    </div>
                    {maxProductLimit > 0 && (
                        <Badge variant={currentProductCount >= maxProductLimit ? 'destructive' : 'secondary'}>
                            {currentProductCount}/{maxProductLimit} Products
                        </Badge>
                    )}
                </div>

                {/* Seller Profile Info */}
                {sellerProfile && (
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
                                    Products will be created using your profile's category and subcategory settings.
                                    Business: <strong>{sellerProfile.business_name}</strong>
                                </AlertDescription>
                            </Alert>
                        </CardContent>
                    </Card>
                )}

                {/* Product Limit Warning */}
                {maxProductLimit > 0 && currentProductCount >= maxProductLimit && (
                    <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>Product Limit Reached</AlertTitle>
                        <AlertDescription>
                            You have reached the maximum limit of {maxProductLimit} products. Please delete an existing product to add a new one.
                        </AlertDescription>
                    </Alert>
                )}

                {/* Main Form */}
                <form onSubmit={handleSubmit} className="space-y-6">
                    {Object.keys(errors).length > 0 && (
                        <Alert variant="destructive">
                            <AlertTitle>Error</AlertTitle>
                            <AlertDescription>
                                <ul className="list-disc pl-5">
                                    {Object.values(errors).map((err, i) => <li key={i}>{err}</li>)}
                                </ul>
                            </AlertDescription>
                        </Alert>
                    )}

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Main Content */}
                        <div className="lg:col-span-2 space-y-6">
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
                                        <Label htmlFor="title">Product Title *</Label>
                                        <Input
                                            id="title"
                                            value={data.title}
                                            onChange={e => setData('title', e.target.value)}
                                            placeholder="Enter product title"
                                            className={errors.title ? 'border-red-500' : ''}
                                            required
                                        />
                                        {errors.title && (
                                            <p className="text-sm text-red-500">{errors.title}</p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="description">Description *</Label>
                                        <Textarea
                                            id="description"
                                            value={data.description}
                                            onChange={e => setData('description', e.target.value)}
                                            placeholder="Describe your product..."
                                            rows={4}
                                            className={errors.description ? 'border-red-500' : ''}
                                            required
                                        />
                                        {errors.description && (
                                            <p className="text-sm text-red-500">{errors.description}</p>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="price" className="flex items-center">
                                                ₦ Price *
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
                                                required
                                            />
                                            {errors.price && (
                                                <p className="text-sm text-red-500">{errors.price}</p>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label className="flex items-center">
                                                <Tag className="h-3 w-3 mr-1" />
                                                Category *
                                                {sellerProfile && <span className="ml-1 text-xs text-gray-500">(From Profile)</span>}
                                            </Label>
                                            <Select
                                                value={data.category_id}
                                                onValueChange={value => setData('category_id', value)}
                                                disabled={!!sellerProfile?.category_id || loadingSubcategories}
                                            >
                                                <SelectTrigger id="category_id" className={errors.category_id ? 'border-red-500' : ''}>
                                                    <SelectValue placeholder="Select a category" />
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
                                            {sellerProfile?.category_id && (
                                                <p className="text-xs text-blue-600">
                                                    Category is set from your seller profile
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Subcategory Selection */}
                                    <div className="space-y-2">
                                        <Label htmlFor="subcategory_id">
                                            Subcategory *
                                            {sellerProfile && <span className="ml-1 text-xs text-gray-500">(From Profile)</span>}
                                        </Label>
                                        <Select
                                            value={data.subcategory_id}
                                            onValueChange={value => setData('subcategory_id', value)}
                                            disabled={loadingSubcategories || (!data.category_id && !sellerProfile?.category_id) || !!sellerProfile?.subcategory_id}
                                        >
                                            <SelectTrigger id="subcategory_id" className={errors.subcategory_id ? 'border-red-500' : ''}>
                                                <SelectValue placeholder={
                                                    loadingSubcategories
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
                                            {sellerProfile?.subcategory_id
                                                ? "🔒 Subcategory is locked and set from your seller profile"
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
                                        {data.tags.length === 0 && (
                                            <span className="text-sm text-gray-500">No tags added yet</span>
                                        )}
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
                                    <p className="text-xs text-gray-500">
                                        Tags help customers find your products. Press Enter to add multiple tags.
                                    </p>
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
                                    <div className="flex items-center justify-between">
                                        <Label htmlFor="is_active" className="flex items-center">
                                            <CheckCircle className="h-3 w-3 mr-1" />
                                            Active Status
                                        </Label>
                                        <Switch
                                            id="is_active"
                                            className="bg-emerald-500"
                                            checked={data.is_active}
                                            onCheckedChange={checked => setData('is_active', checked)}
                                        />
                                    </div>
                                    <p className="text-xs text-gray-500">
                                        Active products are immediately visible to customers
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
                                            Customer contact will be handled through your WhatsApp By Escrowtrustly.
                                        </AlertDescription>
                                    </Alert>
                                </CardContent>
                            </Card>

                            {/* Product Image */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center space-x-2">
                                        <Image className="h-5 w-5" />
                                        <span>Product Image *</span>
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        <div
                                            className={`border-2 border-dashed rounded-lg p-6 text-center hover:bg-gray-50 transition cursor-pointer ${errors.image ? 'border-red-500' : 'border-gray-300'}`}
                                            onClick={() => document.getElementById('image-upload').click()}
                                        >
                                            {data.image ? (
                                                <div className="space-y-2">
                                                    <div className="w-full h-48 relative">
                                                        <img
                                                            src={URL.createObjectURL(data.image)}
                                                            alt="Product preview"
                                                            className="h-full w-auto mx-auto object-contain"
                                                        />
                                                    </div>
                                                    <Badge variant="outline" className="text-xs">
                                                        {data.image.name} ({Math.round(data.image.size / 1024)} KB)
                                                    </Badge>
                                                    <p className="text-sm text-gray-500">Click to change</p>
                                                </div>
                                            ) : (
                                                <div className="space-y-2">
                                                    <Upload className="h-10 w-10 text-gray-400 mx-auto" />
                                                    <p className="text-sm font-medium">Click to upload image *</p>
                                                    <p className="text-xs text-gray-500">PNG, JPG up to 2MB (Required)</p>
                                                </div>
                                            )}
                                        </div>
                                        <Input
                                            id="image-upload"
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={handleImageChange}
                                        // Remove the required attribute since it's hidden
                                        />
                                        {errors.image && (
                                            <p className="text-sm text-red-500">{errors.image}</p>
                                        )}
                                        {!data.image && (
                                            <p className="text-sm text-red-500">Product image is required</p>
                                        )}
                                        <div className="text-xs text-gray-500 flex items-start space-x-2">
                                            <AlertCircle className="h-3 w-3 mt-0.5" />
                                            <span>Product image is required and increases product visibility</span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Actions */}
                            <Card>
                                <CardContent className="p-4">
                                    <div className="space-y-3">
                                        <Button
                                            type="submit"
                                            className="w-full bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700 transition-colors flex items-center gap-2"
                                            disabled={processing || (maxProductLimit > 0 && currentProductCount >= maxProductLimit) || !data.image}
                                        >
                                            <Save className="h-4 w-4 mr-2" />
                                            {processing ? 'Creating...' : 'Create Product'}
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            className="w-full"
                                            onClick={() => reset()}
                                            disabled={processing}
                                        >
                                            Reset Form
                                        </Button>
                                        <Link href={route('products.seller.index')} className="block">
                                            <Button variant="ghost" className="w-full">
                                                Cancel
                                            </Button>
                                        </Link>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </form>
            </div>
        </AuthenticatedLayout>
    );
}
