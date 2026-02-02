import {useState} from 'react';
import {Head, Link, useForm} from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {Input} from '@/components/ui/input';
import {Button} from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from "@/components/ui/pagination";
import {Search, Plus, Pencil, Eye, Trash2, ChevronLeft, ChevronRight, MoreHorizontal} from 'lucide-react';
import {Badge} from '@/components/ui/badge';

export default function SellerProductIndex({auth, products, categories, filters}) {
    const {data, setData, get, processing} = useForm({
        search: filters.search || '',
        category: filters.category || '',
    });

    const handleSearch = (e) => {
        e.preventDefault();
        get(route('seller.products.index'), {
            preserveState: true,
        });
    };

    const resetFilters = () => {
        setData({
            search: '',
            category: '',
        });
        get(route('seller.products.index'), {
            preserveState: true,
        });
    };

    const navigateToPage = (page) => {
        get(page, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex justify-between items-center">
                    <h2 className="font-semibold text-xl text-gray-800 leading-tight">My Products</h2>
                    <Link href={route('products.create')}>
                        <Button className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700 transition-colors flex items-center gap-2">
                            <Plus className="h-4 w-4"/>
                            Add New Product
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="My Products | EscrowTrustly"/>

            <div className="space-y-6">
                {/* Filters */}
                <div className="bg-white p-6 shadow-sm rounded-lg border border-gray-100">
                    <form onSubmit={handleSearch} className="space-y-4 md:space-y-0 md:flex md:gap-4 md:items-end">
                        <div className="flex-1">
                            <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">
                                Search
                            </label>
                            <div className="relative">
                                <Search
                                    className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400"/>
                                <Input
                                    id="search"
                                    type="text"
                                    placeholder="Search by title or description"
                                    value={data.search}
                                    onChange={(e) => setData('search', e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                        </div>

                        <div className="flex-1">
                            <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
                                Category
                            </label>
                            <Select
                                value={data.category}
                                onValueChange={(value) => setData('category', value)}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="All Categories"/>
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

                        <div className="flex gap-2">
                            <Button type="submit" disabled={processing} className="whitespace-nowrap bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700 transition-colors flex items-center gap-2">
                                {processing ? 'Searching...' : 'Search'}
                            </Button>
                            <Button type="button" variant="outline" onClick={resetFilters}
                                    className="whitespace-nowrap">
                                Reset
                            </Button>
                        </div>
                    </form>
                </div>

                {/* Products */}
                {products.data.length > 0 ? (
                    <div className="space-y-4">
                        <div className="overflow-x-auto bg-white shadow-sm rounded-lg border border-gray-100">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Product</TableHead>
                                        <TableHead>Category</TableHead>
                                        <TableHead>Price</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {products.data.map((product) => (
                                        <TableRow key={product.id}>
                                            <TableCell>
                                                <div className="flex items-center space-x-3">
                                                    {product.image && (
                                                        <img
                                                            src={`/storage/${product.image}`}
                                                            alt={product.title}
                                                            className="h-10 w-10 rounded-md object-cover"
                                                        />
                                                    )}
                                                    <div>
                                                        <div className="font-medium">{product.title}</div>
                                                        <div className="text-sm text-gray-500 truncate max-w-xs">
                                                            {product.description}
                                                        </div>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant="secondary">
                                                    {product.category?.name || 'Uncategorized'}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>₦{product.price}</TableCell>
                                            <TableCell>
                                                <Badge variant={product.is_active ? 'default' : 'secondary'} className={product.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}>
                                                    {product.is_active ? 'Active' : 'Inactive'}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex items-center justify-end space-x-2">
                                                    <Link href={route('products.view', product.id)}>
                                                        <Button variant="outline" size="sm">
                                                            <Eye className="h-4 w-4"/>
                                                        </Button>
                                                    </Link>
                                                    <Link href={route('products.edit', product.id)}>
                                                        <Button variant="outline" size="sm">
                                                            <Pencil className="h-4 w-4"/>
                                                        </Button>
                                                    </Link>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>

                        {/* Pagination */}
                        <div className="flex justify-center">
                            <Pagination>
                                <PaginationContent>
                                    {products.prev_page_url && (
                                        <PaginationItem>
                                            <PaginationPrevious
                                                href="#"
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    navigateToPage(products.prev_page_url);
                                                }}
                                            />
                                        </PaginationItem>
                                    )}

                                    {products.links.slice(1, -1).map((link, index) => (
                                        <PaginationItem key={index}>
                                            <PaginationLink
                                                href="#"
                                                isActive={link.active}
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    if (link.url) navigateToPage(link.url);
                                                }}
                                            >
                                                {link.label}
                                            </PaginationLink>
                                        </PaginationItem>
                                    ))}

                                    {products.next_page_url && (
                                        <PaginationItem>
                                            <PaginationNext
                                                href="#"
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    navigateToPage(products.next_page_url);
                                                }}
                                            />
                                        </PaginationItem>
                                    )}
                                </PaginationContent>
                            </Pagination>
                        </div>
                    </div>
                ) : (
                    <EmptyProductsState
                        title="No products found"
                        description="You haven't added any products yet, or no products match your search criteria."
                        createRoute={route('products.create')}
                    />
                )}
            </div>
        </AuthenticatedLayout>
    );
}

function EmptyProductsState({title, description, createRoute}) {
    return (
        <div className="bg-white p-12 shadow-sm rounded-lg text-center border border-gray-100">
            <div className="mx-auto w-16 h-16 flex items-center justify-center rounded-full bg-blue-50">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5}
                     stroke="currentColor" className="w-8 h-8 text-blue-600">
                    <path strokeLinecap="round" strokeLinejoin="round"
                          d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z"/>
                </svg>
            </div>
            <h3 className="mt-4 text-lg font-medium text-gray-900">{title}</h3>
            <p className="mt-2 text-sm text-gray-500">{description}</p>
            <div className="mt-6">
                <Link href={createRoute}>
                    <Button className="flex items-center gap-1">
                        <Plus className="h-4 w-4"/>
                        Add Your First Product
                    </Button>
                </Link>
            </div>
        </div>
    );
}
