import {Head, Link, useForm} from '@inertiajs/react';
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout.jsx";
import {Card, CardHeader, CardContent} from '@/components/ui/card';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {Label} from '@/components/ui/label';
import {Select, SelectItem, SelectContent, SelectTrigger, SelectValue} from '@/components/ui/select';
import {Badge} from '@/components/ui/badge';
import {Table, TableHead, TableRow, TableCell, TableBody, TableHeader} from '@/components/ui/table';
import {Avatar, AvatarFallback, AvatarImage} from '@/components/ui/avatar';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';
import {Tooltip, TooltipContent, TooltipProvider, TooltipTrigger} from '@/components/ui/tooltip';
import {
    Package, Search, Filter, Edit, Trash2, Eye, Plus,
    DollarSign, Calendar, User, Tag, CheckCircle, XCircle,
    RefreshCw, MoreHorizontal, ExternalLink, Star
} from 'lucide-react';

export default function ProductsIndex({products, categories, sellers, filters}) {
    const {data, setData, get} = useForm({
        search: filters.search || '',
        category: filters.category || '',
        status: filters.status ?? '',
        seller: filters.seller || '',
    });

    const handleFilter = (e) => {
        e.preventDefault();
        get(route('admin.products'), {preserveState: true});
    };

    const clearFilters = () => {
        setData({
            search: '',
            category: '',
            status: '',
            seller: ''
        });
        get(route('admin.products'), {
            data: {search: '', category: '', status: '', seller: ''},
            preserveState: true
        });
    };

    const formatPrice = (price) => {
        return `₦${Number(price).toLocaleString('en-NG')}`;
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const getStatusIcon = (isActive) => {
        return isActive ? (
            <CheckCircle className="h-4 w-4 text-emerald-500"/>
        ) : (
            <XCircle className="h-4 w-4 text-red-500"/>
        );
    };

    const getStatusBadgeVariant = (isActive) => {
        return isActive ? 'default' : 'destructive';
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-emerald-800">Products Management</h2>
                    <Link href={route('admin.products.create')}>
                        <Button className="bg-emerald-600 hover:bg-emerald-700">
                            <Plus className="h-4 w-4 mr-2"/>
                            Add Product
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Products Management"/>

            <div className="space-y-6">
                {/* Filters */}
                <Card className="border-emerald-200">
                    <CardHeader className="bg-emerald-50 border-b border-emerald-200">
                        <div className="flex items-center space-x-2">
                            <Filter className="h-5 w-5 text-emerald-600"/>
                            <h3 className="text-lg font-semibold text-emerald-800">Filters</h3>
                        </div>
                    </CardHeader>
                    <CardContent className="p-6">
                        <form onSubmit={handleFilter} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div>
                                <Label htmlFor="search" className="text-emerald-700">Search</Label>
                                <div className="relative">
                                    <Search className="absolute left-3 top-3 h-4 w-4 text-emerald-400"/>
                                    <Input
                                        id="search"
                                        type="text"
                                        placeholder="Search products..."
                                        value={data.search}
                                        onChange={(e) => setData('search', e.target.value)}
                                        className="pl-10 border-emerald-300 focus:border-emerald-500"
                                    />
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="category" className="text-emerald-700">Category</Label>
                                <Select value={data.category} onValueChange={(value) => setData('category', value)}>
                                    <SelectTrigger className="border-emerald-300 focus:border-emerald-500">
                                        <SelectValue placeholder="Select category"/>
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="default">All Categories</SelectItem>
                                        {categories.map((category) => (
                                            <SelectItem key={category.id} value={category.id.toString()}>
                                                {category.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div>
                                <Label htmlFor="seller" className="text-emerald-700">Seller</Label>
                                <Select value={data.seller} onValueChange={(value) => setData('seller', value)}>
                                    <SelectTrigger className="border-emerald-300 focus:border-emerald-500">
                                        <SelectValue placeholder="Select seller"/>
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="default">All Sellers</SelectItem>
                                        {sellers.map((seller) => (
                                            <SelectItem key={seller.id} value={seller.id.toString()}>
                                                {seller.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div>
                                <Label htmlFor="status" className="text-emerald-700">Status</Label>
                                <Select value={data.status.toString()}
                                        onValueChange={(value) => setData('status', value === '' ? '' : value === 'true')}>
                                    <SelectTrigger className="border-emerald-300 focus:border-emerald-500">
                                        <SelectValue placeholder="Select status"/>
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="default">All Status</SelectItem>
                                        <SelectItem value="true">Active</SelectItem>
                                        <SelectItem value="false">Inactive</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="md:col-span-4 flex space-x-2">
                                <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700">
                                    <Search className="h-4 w-4 mr-2"/>
                                    Apply Filters
                                </Button>
                                <Button type="button" variant="outline" onClick={clearFilters}
                                        className="border-emerald-300 text-emerald-700 hover:bg-emerald-50">
                                    <RefreshCw className="h-4 w-4 mr-2"/>
                                    Clear Filters
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                {/* Products Table */}
                <Card className="border-emerald-200">
                    <CardHeader className="bg-emerald-50 border-b border-emerald-200">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                                <Package className="h-5 w-5 text-emerald-600"/>
                                <h3 className="text-lg font-semibold text-emerald-800">
                                    Products ({products.total})
                                </h3>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow className="bg-emerald-50/50">
                                        <TableHead className="text-emerald-700">Product</TableHead>
                                        <TableHead className="text-emerald-700">Category</TableHead>
                                        <TableHead className="text-emerald-700">Seller</TableHead>
                                        <TableHead className="text-emerald-700">Price</TableHead>
                                        <TableHead className="text-emerald-700">Status</TableHead>
                                        <TableHead className="text-emerald-700">Created</TableHead>
                                        <TableHead className="text-emerald-700">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {products.data.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                                                No products found matching your criteria.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        products.data.map((product) => (
                                            <TableRow key={product.id} className="hover:bg-emerald-50/30">
                                                <TableCell>
                                                    <div className="flex items-center space-x-3">
                                                        <Avatar className="h-10 w-10">
                                                            <AvatarImage
                                                                src={product.image ? `/storage/${product.image}` : '/placeholder-image.jpg'}
                                                                alt={product.title}
                                                            />
                                                            <AvatarFallback className="bg-emerald-100 text-emerald-600">
                                                                {product.title.substring(0, 2).toUpperCase()}
                                                            </AvatarFallback>
                                                        </Avatar>
                                                        <div>
                                                            <div
                                                                className="font-medium text-gray-900">{product.title}</div>
                                                            <div
                                                                className="text-sm text-gray-500 truncate max-w-[200px]">
                                                                {product.description}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant="outline"
                                                           className="border-emerald-300 text-emerald-700">
                                                        <Tag className="h-3 w-3 mr-1"/>
                                                        {product.category?.name || 'No Category'}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center space-x-2">
                                                        <Avatar className="h-6 w-6">
                                                            <AvatarFallback
                                                                className="bg-emerald-100 text-emerald-600 text-xs">
                                                                {product.seller?.name?.substring(0, 2).toUpperCase() || 'UN'}
                                                            </AvatarFallback>
                                                        </Avatar>
                                                        <span className="text-sm text-gray-700">
                                                                                                                {product.seller?.name || 'Unknown'}
                                                                                                            </span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center text-emerald-600 font-semibold">
                                                        {formatPrice(product.price)}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant={getStatusBadgeVariant(product.is_active)}
                                                           className="flex items-center w-fit">
                                                        {getStatusIcon(product.is_active)}
                                                        <span className="ml-1">
                                                                                                                {product.is_active ? 'Active' : 'Inactive'}
                                                                                                            </span>
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center text-gray-600">
                                                        <Calendar className="h-4 w-4 mr-1"/>
                                                        {formatDate(product.created_at)}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Button variant="ghost"
                                                                    className="h-8 w-8 p-0 hover:bg-emerald-100">
                                                                <MoreHorizontal className="h-4 w-4"/>
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end" className="w-48">
                                                            <DropdownMenuItem asChild>
                                                                <Link href={route('admin.products.show', product.id)}
                                                                      className="flex items-center">
                                                                    <Eye className="h-4 w-4 mr-2"/>
                                                                    View Details
                                                                </Link>
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem asChild>
                                                                <Link href={route('admin.products.edit', product.id)}
                                                                      className="flex items-center">
                                                                    <Edit className="h-4 w-4 mr-2"/>
                                                                    Edit Product
                                                                </Link>
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem asChild>
                                                                <Link href={route('products.show', product.id)}
                                                                      className="flex items-center">
                                                                    <ExternalLink className="h-4 w-4 mr-2"/>
                                                                    View on Site
                                                                </Link>
                                                            </DropdownMenuItem>
                                                            <DropdownMenuSeparator/>
                                                            <DropdownMenuItem asChild>
                                                                <Link
                                                                    href={route('admin.products.toggle-status', product.id)}
                                                                    method="patch"
                                                                    as="button"
                                                                    className="flex items-center w-full"
                                                                >
                                                                    {product.is_active ? (
                                                                        <XCircle className="h-4 w-4 mr-2"/>
                                                                    ) : (
                                                                        <CheckCircle className="h-4 w-4 mr-2"/>
                                                                    )}
                                                                    {product.is_active ? 'Deactivate' : 'Activate'}
                                                                </Link>
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem asChild>
                                                                <Link
                                                                    href={route('admin.products.destroy', product.id)}
                                                                    method="delete"
                                                                    as="button"
                                                                    className="flex items-center w-full text-red-600"
                                                                    onBefore={() => confirm('Are you sure you want to delete this product?')}
                                                                >
                                                                    <Trash2 className="h-4 w-4 mr-2"/>
                                                                    Delete Product
                                                                </Link>
                                                            </DropdownMenuItem>
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </div>

                        {/* Pagination */}
                        {products.last_page > 1 && (
                            <div className="flex items-center justify-between px-6 py-4 border-t border-emerald-200">
                                <div className="text-sm text-gray-600">
                                    Showing {products.from} to {products.to} of {products.total} results
                                </div>
                                <div className="flex space-x-2">
                                    {products.links.map((link, index) => (
                                        <Link
                                            key={index}
                                            href={link.url || '#'}
                                            className={`px-3 py-2 text-sm rounded-md ${
                                                link.active
                                                    ? 'bg-emerald-600 text-white'
                                                    : link.url
                                                        ? 'text-emerald-600 hover:bg-emerald-100'
                                                        : 'text-gray-400 cursor-not-allowed'
                                            }`}
                                            preserveState
                                            dangerouslySetInnerHTML={{__html: link.label}}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}
