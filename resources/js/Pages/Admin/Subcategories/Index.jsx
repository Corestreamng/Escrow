import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout.jsx";
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Search, Plus, Edit, Trash2, ToggleLeft, ToggleRight,
  Package, Tag, Filter, CheckCircle, XCircle, AlertCircle
} from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function SubcategoriesIndex({ subcategories = { data: [], links: [], total: 0, from: 0, to: 0 }, categories = [], filters = {} }) {
    const [searchTerm, setSearchTerm] = useState(filters.search || '');
    const [selectedCategory, setSelectedCategory] = useState(filters.category || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || '');

    const handleSearch = (e) => {
        e.preventDefault();
        router.get(route('admin.subcategories'), {
            search: searchTerm,
            category: selectedCategory,
            status: statusFilter,
        }, {
            preserveState: true,
            replace: true,
        });
    };

    const clearFilters = () => {
        setSearchTerm('');
        setSelectedCategory('');
        setStatusFilter('');
        router.get(route('admin.subcategories'), {}, {
            preserveState: true,
            replace: true,
        });
    };

    const toggleStatus = (subcategory) => {
        router.patch(route('admin.subcategories.toggle-status', subcategory.id), {}, {
            preserveScroll: true,
        });
    };

    const deleteSubcategory = (subcategory) => {
        if (confirm(`Are you sure you want to delete "${subcategory.name}"? This action cannot be undone.`)) {
            router.delete(route('admin.subcategories.destroy', subcategory.id), {
                preserveScroll: true,
            });
        }
    };

    return (
        <AuthenticatedLayout>
            <Head title="Manage Subcategories" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-3">
                        <div className="p-2 bg-purple-100 rounded-lg">
                            <Tag className="h-6 w-6 text-purple-600" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">Manage Subcategories</h1>
                            <p className="text-gray-600">Create and manage product subcategories</p>
                        </div>
                    </div>
                    <Link href={route('admin.subcategories.create')}>
                        <Button className="bg-purple-600 hover:bg-purple-700">
                            <Plus className="h-4 w-4 mr-2" />
                            Add Subcategory
                        </Button>
                    </Link>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Card>
                        <CardContent className="p-4">
                            <div className="flex items-center space-x-2">
                                <div className="p-2 bg-blue-100 rounded-lg">
                                    <Tag className="h-4 w-4 text-blue-600" />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-600">Total Subcategories</p>
                                    <p className="text-xl font-bold">{subcategories.total}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-4">
                            <div className="flex items-center space-x-2">
                                <div className="p-2 bg-green-100 rounded-lg">
                                    <CheckCircle className="h-4 w-4 text-green-600" />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-600">Active</p>
                                    <p className="text-xl font-bold">
                                        {subcategories.data ? subcategories.data.filter(s => s.is_active).length : 0}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-4">
                            <div className="flex items-center space-x-2">
                                <div className="p-2 bg-red-100 rounded-lg">
                                    <XCircle className="h-4 w-4 text-red-600" />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-600">Inactive</p>
                                    <p className="text-xl font-bold">
                                        {subcategories.data ? subcategories.data.filter(s => !s.is_active).length : 0}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-4">
                            <div className="flex items-center space-x-2">
                                <div className="p-2 bg-orange-100 rounded-lg">
                                    <Package className="h-4 w-4 text-orange-600" />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-600">With Products</p>
                                    <p className="text-xl font-bold">
                                        {subcategories.data ? subcategories.data.filter(s => s.products_count > 0).length : 0}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Filters */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center space-x-2">
                            <Filter className="h-5 w-5" />
                            <span>Filters</span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Search</label>
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                    <Input
                                        type="text"
                                        placeholder="Search subcategories..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="pl-10"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">Category</label>
                                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="All categories" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="default">All categories</SelectItem>
                                        {categories.map(category => (
                                            <SelectItem key={category.id} value={category.id.toString()}>
                                                {category.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">Status</label>
                                <Select value={statusFilter} onValueChange={setStatusFilter}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="All statuses" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="default">All statuses</SelectItem>
                                        <SelectItem value="1">Active</SelectItem>
                                        <SelectItem value="0">Inactive</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2 flex items-end">
                                <div className="flex space-x-2 w-full">
                                    <Button type="submit" className="flex-1">
                                        <Search className="h-4 w-4 mr-2" />
                                        Search
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={clearFilters}
                                        className="flex-1"
                                    >
                                        Clear
                                    </Button>
                                </div>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                {/* Subcategories Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Subcategories ({subcategories.total})</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {subcategories.data && subcategories.data.length > 0 ? (
                            <div className="space-y-4">
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="border-b">
                                                <th className="text-left p-4">Name</th>
                                                <th className="text-left p-4">Category</th>
                                                <th className="text-left p-4">Description</th>
                                                <th className="text-left p-4">Products</th>
                                                <th className="text-left p-4">Status</th>
                                                <th className="text-left p-4">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {subcategories.data.map((subcategory) => (
                                                <tr key={subcategory.id} className="border-b hover:bg-gray-50">
                                                    <td className="p-4">
                                                        <div className="font-medium">{subcategory.name}</div>
                                                        <div className="text-sm text-gray-500">
                                                            ID: {subcategory.id}
                                                        </div>
                                                    </td>
                                                    <td className="p-4">
                                                        <Badge variant="outline">
                                                            {subcategory.category?.name}
                                                        </Badge>
                                                    </td>
                                                    <td className="p-4">
                                                        <div className="text-sm text-gray-600 max-w-xs truncate">
                                                            {subcategory.description || 'No description'}
                                                        </div>
                                                    </td>
                                                    <td className="p-4">
                                                        <div className="flex items-center space-x-1">
                                                            <Package className="h-4 w-4 text-gray-400" />
                                                            <span className="text-sm">
                                                                {subcategory.products_count || 0}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="p-4">
                                                        <button
                                                            onClick={() => toggleStatus(subcategory)}
                                                            className="flex items-center space-x-1"
                                                        >
                                                            {subcategory.is_active ? (
                                                                <>
                                                                    <ToggleRight className="h-5 w-5 text-green-500" />
                                                                    <Badge className="bg-green-100 text-green-800">
                                                                        Active
                                                                    </Badge>
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <ToggleLeft className="h-5 w-5 text-gray-400" />
                                                                    <Badge variant="secondary">
                                                                        Inactive
                                                                    </Badge>
                                                                </>
                                                            )}
                                                        </button>
                                                    </td>
                                                    <td className="p-4">
                                                        <div className="flex items-center space-x-2">
                                                            <Link href={route('admin.subcategories.edit', subcategory.id)}>
                                                                <Button size="sm" variant="outline">
                                                                    <Edit className="h-4 w-4 mr-1" />
                                                                    Edit
                                                                </Button>
                                                            </Link>
                                                            <Button
                                                                size="sm"
                                                                variant="outline"
                                                                onClick={() => deleteSubcategory(subcategory)}
                                                                className="text-red-600 hover:bg-red-50 border-red-300"
                                                                disabled={subcategory.products_count > 0}
                                                            >
                                                                <Trash2 className="h-4 w-4 mr-1" />
                                                                Delete
                                                            </Button>
                                                        </div>
                                                        {subcategory.products_count > 0 && (
                                                            <p className="text-xs text-gray-500 mt-1">
                                                                Cannot delete: has products
                                                            </p>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Pagination */}
                                {subcategories.links && subcategories.links.length > 3 && (
                                    <div className="flex justify-between items-center mt-6">
                                        <div className="text-sm text-gray-600">
                                            Showing {subcategories.from} to {subcategories.to} of {subcategories.total} results
                                        </div>
                                        <div className="flex space-x-1">
                                            {subcategories.links.map((link, index) => {
                                                if (!link.url) {
                                                    return (
                                                        <span
                                                            key={index}
                                                            className="px-3 py-1 text-sm rounded cursor-not-allowed opacity-50 bg-gray-100 text-gray-700"
                                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                                        />
                                                    );
                                                }

                                                return (
                                                    <Link
                                                        key={index}
                                                        href={link.url}
                                                        className={`px-3 py-1 text-sm rounded ${
                                                            link.active
                                                                ? 'bg-purple-600 text-white'
                                                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                                        }`}
                                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                                    />
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <Alert>
                                <AlertCircle className="h-4 w-4" />
                                <AlertDescription>
                                    No subcategories found. {filters.search || filters.category ? 'Try adjusting your filters.' : 'Create your first subcategory to get started.'}
                                </AlertDescription>
                            </Alert>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}
