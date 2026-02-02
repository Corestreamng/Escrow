import { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout.jsx";
import { 
    Card, 
    CardContent, 
    CardHeader, 
    CardTitle 
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { 
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Search,
    Users,
    Filter,
    ExternalLink,
} from 'lucide-react';
import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from "@/components/ui/pagination";
import { Badge } from '@/components/ui/badge';

export default function SellerDatabase({ auth, sellers, filters }) {
    const { data, setData, get, processing } = useForm({
        search: filters.search || '',
        approval_status: filters.approval_status || '',
    });

    const handleFilter = (e) => {
        e.preventDefault();
        get(route('admin.seller.database'), {preserveState: true});
    };

    const clearFilters = () => {
        setData({
            search: '',
            approval_status: '',
        });
        get(route('admin.seller.database'), {
            data: {search: '', approval_status: ''},
            preserveState: true
        });
    };

    const navigateToPage = (url) => {
        get(url, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    // Create table rows - one row per product
    const createTableRows = () => {
        let rows = [];
        let serialNumber = ((sellers.current_page - 1) * sellers.per_page) + 1;

        sellers.data.forEach(seller => {
            if (seller.products && seller.products.length > 0) {
                seller.products.forEach((product, productIndex) => {
                    rows.push({
                        serialNumber: productIndex === 0 ? serialNumber : '',
                        seller,
                        product,
                        isFirstProduct: productIndex === 0
                    });
                });
                serialNumber++;
            } else {
                // If seller has no products, still show one row
                rows.push({
                    serialNumber: serialNumber,
                    seller,
                    product: null,
                    isFirstProduct: true
                });
                serialNumber++;
            }
        });

        return rows;
    };

    const tableRows = createTableRows();

    const formatWhatsAppNumber = (number) => {
        if (!number) return 'N/A';
        return number.startsWith('+') ? number : `+234${number.replace(/^0/, '')}`;
    };

    const getWhatsAppLink = (number) => {
        if (!number) return '#';
        const formatted = formatWhatsAppNumber(number);
        return `https://wa.me/${formatted.replace('+', '')}`;
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">Seller Database</h2>
                        <p className="text-sm text-gray-500">View and manage all seller information and products</p>
                    </div>
                </div>
            }
        >
            <Head title="Seller Database" />

            <div className="space-y-6">
                {/* Filters */}
                <Card>
                    <CardHeader className="bg-gray-50 border-b">
                        <CardTitle className="text-gray-700 flex items-center gap-2">
                            <Filter className="h-4 w-4" />
                            Filters
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-4">
                        <form onSubmit={handleFilter} className="flex flex-wrap gap-4">
                            <div className="flex-1 min-w-[200px]">
                                <div className="relative">
                                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
                                    <Input
                                        type="text"
                                        placeholder="Search by name, email, or business name..."
                                        className="pl-9"
                                        value={data.search}
                                        onChange={e => setData('search', e.target.value)}
                                    />
                                </div>
                            </div>
                            
                            <div className="w-full sm:w-[200px]">
                                <Select 
                                    value={data.approval_status} 
                                    onValueChange={(value) => setData('approval_status', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Approval Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem defaultValue="">All Statuses</SelectItem>
                                        <SelectItem value="1">Approved</SelectItem>
                                        <SelectItem value="0">Pending</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            
                            <div className="flex gap-2">
                                <Button type="submit" disabled={processing}>
                                    Filter
                                </Button>
                                {(data.search || data.approval_status) && (
                                    <Button type="button" variant="outline" onClick={clearFilters}>
                                        Clear
                                    </Button>
                                )}
                            </div>
                        </form>
                    </CardContent>
                </Card>

                {/* Seller Database Table */}
                <Card>
                    <CardHeader className="bg-gray-50 border-b">
                        <CardTitle className="text-gray-700 flex items-center gap-2">
                            <Users className="h-4 w-4" />
                            Seller Database
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        {tableRows.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full border-collapse">
                                    <thead>
                                        <tr className="border-b bg-gray-50">
                                            <th className="text-left p-3 border-r font-medium text-sm">S/N</th>
                                            <th className="text-left p-3 border-r font-medium text-sm">Seller Name</th>
                                            <th className="text-left p-3 border-r font-medium text-sm">Seller Email</th>
                                            <th className="text-left p-3 border-r font-medium text-sm">Seller Description</th>
                                            <th className="text-left p-3 border-r font-medium text-sm">Product ID</th>
                                            <th className="text-left p-3 border-r font-medium text-sm">Product Name</th>
                                            <th className="text-left p-3 border-r font-medium text-sm">Category</th>
                                            <th className="text-left p-3 border-r font-medium text-sm">Sub Category</th>
                                            <th className="text-left p-3 border-r font-medium text-sm">Product Description</th>
                                            <th className="text-left p-3 border-r font-medium text-sm">Price</th>
                                            <th className="text-left p-3 border-r font-medium text-sm">WhatsApp Number</th>
                                            <th className="text-left p-3 font-medium text-sm">Location</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {tableRows.map((row, index) => (
                                            <tr key={`${row.seller.id}-${row.product?.id || 'no-product'}`} className="border-b hover:bg-gray-50">
                                                <td className="p-3 border-r text-sm font-medium">
                                                    {row.serialNumber}
                                                </td>
                                                <td className="p-3 border-r text-sm">
                                                    {row.isFirstProduct ? (
                                                        <div>
                                                            <div className="font-medium">{row.seller.name}</div>
                                                            <Badge variant={row.seller.profile?.is_approved ? "default" : "secondary"} className="mt-1 text-xs">
                                                                {row.seller.profile?.is_approved ? "Approved" : "Pending"}
                                                            </Badge>
                                                        </div>
                                                    ) : ''}
                                                </td>
                                                <td className="p-3 border-r text-sm">
                                                    {row.isFirstProduct ? row.seller.email : ''}
                                                </td>
                                                <td className="p-3 border-r text-sm max-w-[200px]">
                                                    {row.isFirstProduct ? (
                                                        <div className="truncate" title={row.seller.profile?.business_description}>
                                                            {row.seller.profile?.business_description || 'N/A'}
                                                        </div>
                                                    ) : ''}
                                                </td>
                                                <td className="p-3 border-r text-sm">
                                                    {row.product ? row.product.id : 'N/A'}
                                                </td>
                                                <td className="p-3 border-r text-sm max-w-[150px]">
                                                    {row.product ? (
                                                        <div className="truncate" title={row.product.title}>
                                                            {row.product.title}
                                                        </div>
                                                    ) : 'No Products'}
                                                </td>
                                                <td className="p-3 border-r text-sm">
                                                    {row.product?.category?.name || 'N/A'}
                                                </td>
                                                <td className="p-3 border-r text-sm">
                                                    {row.product?.subcategory?.name || 'N/A'}
                                                </td>
                                                <td className="p-3 border-r text-sm max-w-[200px]">
                                                    {row.product ? (
                                                        <div className="truncate" title={row.product.description}>
                                                            {row.product.description}
                                                        </div>
                                                    ) : 'N/A'}
                                                </td>
                                                <td className="p-3 border-r text-sm font-medium">
                                                    {row.product ? `₦${Number(row.product.price).toLocaleString()}` : 'N/A'}
                                                </td>
                                                <td className="p-3 border-r text-sm">
                                                    {row.isFirstProduct && row.seller.profile?.whatsapp_number ? (
                                                        <div className="flex items-center gap-1">
                                                            <span>{formatWhatsAppNumber(row.seller.profile.whatsapp_number)}</span>
                                                            <Link 
                                                                href={getWhatsAppLink(row.seller.profile.whatsapp_number)}
                                                                className="text-green-600 hover:text-green-800"
                                                                target="_blank"
                                                            >
                                                                <ExternalLink className="h-3 w-3" />
                                                            </Link>
                                                        </div>
                                                    ) : row.isFirstProduct ? 'N/A' : ''}
                                                </td>
                                                <td className="p-3 text-sm">
                                                    {row.isFirstProduct ? `${row.seller.profile?.city || ''}, ${row.seller.profile?.state || ''}`.replace(/^,\s*/, '') || 'N/A' : ''}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="text-center py-12">
                                <Users className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                                <h3 className="text-lg font-medium text-gray-900">No sellers found</h3>
                                <p className="text-gray-500 mt-1">Try adjusting your filters or search criteria</p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Pagination */}
                {sellers.links && sellers.links.length > 3 && (
                    <div className="flex justify-center">
                        <Pagination>
                            <PaginationContent>
                                {sellers.links.map((link, i) => {
                                    if (i === 0) {
                                        return link.url && (
                                            <PaginationItem key="previous">
                                                <PaginationPrevious 
                                                    href="#" 
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        navigateToPage(link.url);
                                                    }}
                                                />
                                            </PaginationItem>
                                        );
                                    }
                                    
                                    if (i === sellers.links.length - 1) {
                                        return link.url && (
                                            <PaginationItem key="next">
                                                <PaginationNext 
                                                    href="#" 
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        navigateToPage(link.url);
                                                    }}
                                                />
                                            </PaginationItem>
                                        );
                                    }
                                    
                                    return (
                                        <PaginationItem key={i}>
                                            <PaginationLink 
                                                href="#"
                                                isActive={link.active}
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    if (link.url) navigateToPage(link.url);
                                                }}
                                                dangerouslySetInnerHTML={{ __html: link.label }}
                                            />
                                        </PaginationItem>
                                    );
                                })}
                            </PaginationContent>
                        </Pagination>
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}