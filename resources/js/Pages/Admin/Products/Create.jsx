import { Head, useForm, Link } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout.jsx";
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectItem, SelectContent, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import {
    ArrowLeft, Save, Package, DollarSign, Tag, User,
    ExternalLink, Image, Upload, AlertCircle, Plus, X
} from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function CreateProduct({ categories, subcategories = [], sellers }) {
    const [availableSubcategories, setAvailableSubcategories] = useState([]);
    const [loadingSubcategories, setLoadingSubcategories] = useState(false);
    const [selectedSellerProfile, setSelectedSellerProfile] = useState(null);

    const { data, setData, post, processing, errors, reset } = useForm({
        title: '',
        description: '',
        price: '',
        seller_id: '',
        category_id: '',
        subcategory_id: '',
        is_active: true,
        tags: [],
        image: null
    });

    // Update category and subcategory when seller is selected
    useEffect(() => {
        if (data.seller_id) {
            const seller = sellers.find(s => s.id.toString() === data.seller_id);
            if (seller?.profile) {
                setSelectedSellerProfile(seller.profile);
                // Auto-set and lock category and subcategory from seller profile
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
                // Only clear if no seller profile exists
                setData(prev => ({
                    ...prev,
                    category_id: '',
                    subcategory_id: ''
                }));
                setAvailableSubcategories([]);
            }
        } else {
            setSelectedSellerProfile(null);
            setData(prev => ({
                ...prev,
                category_id: '',
                subcategory_id: ''
            }));
            setAvailableSubcategories([]);
        }
    }, [data.seller_id, sellers, subcategories]);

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

    const handleSubmit = (e) => {
        e.preventDefault();

        // Client-side validation
        const requiredFields = {
            title: 'Product title is required',
            description: 'Product description is required',
            price: 'Product price is required',
            seller_id: 'Seller is required',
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
            const errorMessage = Object.values(validationErrors).join('\n');
            alert(`Please fix the following errors:\n\n${errorMessage}`);
            return;
        }

        post(route('admin.products.store'), {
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
                        <Link href={route('admin.products')}>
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
                                <p className="text-sm text-gray-500">Add a new product to the inventory</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Form */}
                <form onSubmit={handleSubmit} className="space-y-6">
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
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Main Content */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* Seller Profile Info */}
                            {selectedSellerProfile && (
                                <Card className="mb-4">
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
                                                Using seller's profile category and subcategory. These fields are locked based on seller's business profile.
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
                                                {selectedSellerProfile && <span className="ml-1 text-xs text-gray-500">(Locked - From Seller Profile)</span>}
                                            </Label>
                                            <Select
                                                value={data.category_id}
                                                onValueChange={value => setData('category_id', value)}
                                                disabled={!!selectedSellerProfile?.category_id}
                                            >
                                                <SelectTrigger className={errors.category_id ? 'border-red-500' : ''}>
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
                                            {selectedSellerProfile?.category_id && (
                                                <p className="text-xs text-blue-600">
                                                    🔒 Category is locked and set from seller's business profile
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Subcategory Selection */}
                                    {(data.category_id || selectedSellerProfile?.category_id) && (
                                        <div className="space-y-2">
                                            <Label htmlFor="subcategory_id">
                                                Subcategory *
                                                {selectedSellerProfile?.subcategory_id && <span className="ml-1 text-xs text-gray-500">(Locked - From Seller Profile)</span>}
                                            </Label>
                                            <Select
                                                value={data.subcategory_id}
                                                onValueChange={value => setData('subcategory_id', value)}
                                                disabled={availableSubcategories.length === 0 || !!selectedSellerProfile?.subcategory_id}
                                            >
                                                <SelectTrigger id="subcategory_id" className={errors.subcategory_id ? 'border-red-500' : ''}>
                                                    <SelectValue placeholder={
                                                        availableSubcategories.length > 0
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
                                    )}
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
                                                    className="ml-1 text-gray-500 hover:text-red-500 focus:outline-none"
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
                                    <div className="space-y-2">
                                        <Label htmlFor="seller_id" className="flex items-center">
                                            <User className="h-3 w-3 mr-1" />
                                            Seller *
                                        </Label>
                                        <Select
                                            value={data.seller_id}
                                            onValueChange={value => setData('seller_id', value)}
                                        >
                                            <SelectTrigger id="seller_id" className={errors.seller_id ? 'border-red-500' : ''}>
                                                <SelectValue placeholder="Select a seller" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {sellers.map(seller => (
                                                    <SelectItem key={seller.id} value={seller.id.toString()}>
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
                                        <Label htmlFor="is_active">Active Status</Label>
                                        <Switch
                                            id="is_active"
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
                                                    <div className="flex justify-center">
                                                        <img
                                                            src={URL.createObjectURL(data.image)}
                                                            alt="Product preview"
                                                            className="h-32 object-contain"
                                                        />
                                                    </div>
                                                    <p className="text-sm">{data.image.name}</p>
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setData('image', null);
                                                        }}
                                                    >
                                                        Change Image
                                                    </Button>
                                                </div>
                                            ) : (
                                                <div className="space-y-2">
                                                    <div className="flex justify-center">
                                                        <Upload className="h-10 w-10 text-gray-300" />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <p className="text-sm font-medium">
                                                            Click to upload product image *
                                                        </p>
                                                        <p className="text-xs text-gray-500">
                                                            PNG, JPG up to 2MB (Required)
                                                        </p>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                        <Input
                                            id="image-upload"
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={handleImageChange}
                                        // Remove required attribute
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
                                            className="w-full"
                                            disabled={processing || !data.image || !data.seller_id}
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
