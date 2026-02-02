import { Head, useForm, Link } from '@inertiajs/react';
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
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  ArrowLeft, Save, Tag, AlertCircle, Package, CheckCircle, XCircle
} from 'lucide-react';

export default function EditSubcategory({ subcategory, categories }) {
    const { data, setData, patch, processing, errors } = useForm({
        name: subcategory.name || '',
        description: subcategory.description || '',
        category_id: subcategory.category_id?.toString() || '',
        is_active: subcategory.is_active ?? true,
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        patch(route('admin.subcategories.update', subcategory.id));
    };

    return (
        <AuthenticatedLayout>
            <Head title={`Edit ${subcategory.name}`} />

            <div className="max-w-2xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <Link href={route('admin.subcategories')}>
                            <Button variant="ghost" size="sm">
                                <ArrowLeft className="h-4 w-4 mr-2" />
                                Back to Subcategories
                            </Button>
                        </Link>
                        <Separator orientation="vertical" className="h-6" />
                        <div className="flex items-center space-x-3">
                            <div className="p-2 bg-blue-100 rounded-lg">
                                <Tag className="h-6 w-6 text-blue-600" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">Edit Subcategory</h1>
                                <p className="text-sm text-gray-500">Update subcategory information</p>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center space-x-2">
                        <Badge variant={subcategory.is_active ? 'default' : 'secondary'}>
                            {subcategory.is_active ? (
                                <CheckCircle className="h-3 w-3 mr-1" />
                            ) : (
                                <XCircle className="h-3 w-3 mr-1" />
                            )}
                            {subcategory.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                        {subcategory.products_count > 0 && (
                            <Badge variant="outline">
                                <Package className="h-3 w-3 mr-1" />
                                {subcategory.products_count} Products
                            </Badge>
                        )}
                    </div>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-6">
                    {Object.keys(errors).length > 0 && (
                        <Alert variant="destructive">
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription>
                                <ul className="list-disc pl-5">
                                    {Object.values(errors).map((err, i) => <li key={i}>{err}</li>)}
                                </ul>
                            </AlertDescription>
                        </Alert>
                    )}

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center space-x-2">
                                <Package className="h-5 w-5" />
                                <span>Subcategory Information</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">Subcategory Name *</Label>
                                <Input
                                    id="name"
                                    value={data.name}
                                    onChange={e => setData('name', e.target.value)}
                                    placeholder="Enter subcategory name"
                                    className={errors.name ? 'border-red-500' : ''}
                                    required
                                />
                                {errors.name && (
                                    <p className="text-sm text-red-500">{errors.name}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="category_id">Parent Category *</Label>
                                <Select
                                    value={data.category_id}
                                    onValueChange={value => setData('category_id', value)}
                                >
                                    <SelectTrigger id="category_id" className={errors.category_id ? 'border-red-500' : ''}>
                                        <SelectValue placeholder="Select a parent category" />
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
                                <p className="text-xs text-gray-500">
                                    Current: {subcategory.category?.name}
                                </p>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="description">Description</Label>
                                <Textarea
                                    id="description"
                                    value={data.description}
                                    onChange={e => setData('description', e.target.value)}
                                    placeholder="Optional description for the subcategory..."
                                    rows={3}
                                    className={errors.description ? 'border-red-500' : ''}
                                />
                                {errors.description && (
                                    <p className="text-sm text-red-500">{errors.description}</p>
                                )}
                                <p className="text-xs text-gray-500">
                                    Help users understand what products fit in this subcategory
                                </p>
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
                                Active subcategories are visible to sellers when creating products
                            </p>

                            {subcategory.products_count > 0 && !data.is_active && (
                                <Alert>
                                    <AlertCircle className="h-4 w-4" />
                                    <AlertDescription>
                                        This subcategory has {subcategory.products_count} products.
                                        Deactivating it will hide it from new product creation, but existing products will remain unchanged.
                                    </AlertDescription>
                                </Alert>
                            )}
                        </CardContent>
                    </Card>

                    {/* Actions */}
                    <Card>
                        <CardContent className="p-4">
                            <div className="flex space-x-3">
                                <Button
                                    type="submit"
                                    className="flex-1"
                                    disabled={processing}
                                >
                                    <Save className="h-4 w-4 mr-2" />
                                    {processing ? 'Updating...' : 'Update Subcategory'}
                                </Button>
                                <Link href={route('admin.subcategories')}>
                                    <Button variant="outline">
                                        Cancel
                                    </Button>
                                </Link>
                            </div>
                        </CardContent>
                    </Card>
                </form>
            </div>
        </AuthenticatedLayout>
    );
}
