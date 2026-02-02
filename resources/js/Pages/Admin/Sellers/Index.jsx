import { Head, Link, useForm } from '@inertiajs/react';
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout.jsx";
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectItem, SelectContent, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Table, TableHead, TableRow, TableCell, TableBody, TableHeader } from '@/components/ui/table';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
    Users, Search, Filter, Edit, Eye, Plus,
    DollarSign, Calendar, Package, Star, CheckCircle, XCircle,
    RefreshCw, MoreHorizontal, ExternalLink, TrendingUp, Clock,
    UserCheck, UserX, AlertTriangle, ShieldCheck, Phone, MapPin
} from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';

export default function SellersIndex({ sellers, filters }) {
    const { data, setData, get } = useForm({
        search: filters.search || '',
        status: filters.status ?? '',
        approval_status: filters.approval_status ?? '',
    });

    const handleFilter = (e) => {
        e.preventDefault();
        get(route('admin.sellers'), { preserveState: true });
    };

    const clearFilters = () => {
        setData({
            search: '',
            status: '',
            approval_status: ''
        });
        get(route('admin.sellers'), {
            data: { search: '', status: '', approval_status: '' },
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

    const getApprovalStatusBadge = (seller) => {
        if (!seller.profile) {
            return (
                <Badge variant="secondary" className="flex items-center text-xs">
                    <AlertTriangle className="h-3 w-3 mr-1" />
                    No Profile
                </Badge>
            );
        }
        
        if (seller.profile.is_approved) {
            return (
                <Badge className="flex items-center text-xs bg-green-100 text-green-800 border-green-200">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Approved
                </Badge>
            );
        } else {
            return (
                <Badge className="flex items-center text-xs bg-yellow-100 text-yellow-800 border-yellow-200">
                    <Clock className="h-3 w-3 mr-1" />
                    Pending
                </Badge>
            );
        }
    };

    const getStatusIcon = (isActive) => {
        return isActive ? (
            <CheckCircle className="h-4 w-4 text-emerald-500" />
        ) : (
            <XCircle className="h-4 w-4 text-red-500" />
        );
    };

    const getStatusBadgeVariant = (isActive) => {
        return isActive ? 'default' : 'destructive';
    };

    // Separate approved and pending sellers
    const approvedSellers = sellers.data.filter(seller => 
        seller.profile && seller.profile.is_approved
    );
    const pendingSellers = sellers.data.filter(seller => 
        !seller.profile || !seller.profile.is_approved
    );

    const renderSellersTable = (sellersData, title, variant = "default") => (
        <Card className={`border-emerald-200 ${variant === "pending" ? "border-yellow-200" : ""}`}>
            <CardHeader className={`${variant === "pending" ? "bg-yellow-50 border-b border-yellow-200" : "bg-emerald-50 border-b border-emerald-200"}`}>
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                        {variant === "pending" ? (
                            <Clock className="h-5 w-5 text-yellow-600" />
                        ) : (
                            <UserCheck className="h-5 w-5 text-emerald-600" />
                        )}
                        <h3 className={`text-lg font-semibold ${variant === "pending" ? "text-yellow-800" : "text-emerald-800"}`}>
                            {title} ({sellersData.length})
                        </h3>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="p-0">
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow className={variant === "pending" ? "bg-yellow-50/50" : "bg-emerald-50/50"}>
                                <TableHead className={variant === "pending" ? "text-yellow-700" : "text-emerald-700"}>Seller</TableHead>
                                <TableHead className={variant === "pending" ? "text-yellow-700" : "text-emerald-700"}>Business Details</TableHead>
                                <TableHead className={variant === "pending" ? "text-yellow-700" : "text-emerald-700"}>Contact</TableHead>
                                <TableHead className={variant === "pending" ? "text-yellow-700" : "text-emerald-700"}>Products</TableHead>
                                <TableHead className={variant === "pending" ? "text-yellow-700" : "text-emerald-700"}>Sales</TableHead>
                                <TableHead className={variant === "pending" ? "text-yellow-700" : "text-emerald-700"}>Revenue</TableHead>
                                <TableHead className={variant === "pending" ? "text-yellow-700" : "text-emerald-700"}>Status</TableHead>
                                <TableHead className={variant === "pending" ? "text-yellow-700" : "text-emerald-700"}>Joined</TableHead>
                                <TableHead className={variant === "pending" ? "text-yellow-700" : "text-emerald-700"}>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {sellersData.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={9} className="text-center py-8 text-gray-500">
                                        No {title.toLowerCase()} found.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                sellersData.map((seller) => (
                                    <TableRow key={seller.id} className={`hover:${variant === "pending" ? "bg-yellow-50/30" : "bg-emerald-50/30"}`}>
                                        <TableCell>
                                            <div className="flex items-center space-x-3">
                                                <Avatar className="h-12 w-12">
                                                    <AvatarFallback className={`${variant === "pending" ? "bg-yellow-100 text-yellow-600" : "bg-emerald-100 text-emerald-600"}`}>
                                                        {seller.name.substring(0, 2).toUpperCase()}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div>
                                                    <div className="font-medium text-gray-900">{seller.name}</div>
                                                    <div className="text-sm text-gray-500">{seller.email}</div>
                                                    <div className="mt-1">
                                                        {getApprovalStatusBadge(seller)}
                                                    </div>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            {seller.profile ? (
                                                <div className="text-sm max-w-[200px]">
                                                    <div className="font-medium text-gray-900 truncate">
                                                        {seller.profile.business_name || 'N/A'}
                                                    </div>
                                                    {seller.profile.business_description && (
                                                        <div className="text-gray-500 text-xs mt-1 truncate" title={seller.profile.business_description}>
                                                            {seller.profile.business_description.substring(0, 60)}...
                                                        </div>
                                                    )}
                                                    <div className="flex items-center text-gray-500 text-xs mt-1">
                                                        <MapPin className="h-3 w-3 mr-1" />
                                                        {seller.profile.city && seller.profile.state ? 
                                                            `${seller.profile.city}, ${seller.profile.state}` : 
                                                            'Location not set'
                                                        }
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="text-sm text-gray-500">
                                                    <div className="flex items-center">
                                                        <AlertTriangle className="h-4 w-4 mr-2 text-yellow-500" />
                                                        <span className="italic">Profile incomplete</span>
                                                    </div>
                                                </div>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            {seller.profile ? (
                                                <div className="text-sm">
                                                    {seller.profile.whatsapp_number && (
                                                        <div className="flex items-center text-green-600 text-xs mb-1">
                                                            <Phone className="h-3 w-3 mr-1" />
                                                            {seller.profile.whatsapp_number}
                                                        </div>
                                                    )}
                                                    {seller.profile.phone_number && (
                                                        <div className="text-gray-600 text-xs">
                                                            📞 {seller.profile.phone_number}
                                                        </div>
                                                    )}
                                                    {!seller.profile.whatsapp_number && !seller.profile.phone_number && (
                                                        <span className="text-gray-400 text-xs">No contact</span>
                                                    )}
                                                </div>
                                            ) : (
                                                <span className="text-gray-400 text-xs">No profile</span>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center text-emerald-600">
                                                <Package className="h-4 w-4 mr-1" />
                                                <span className="font-medium">{seller.products_count || 0}</span>
                                                <span className="text-xs text-gray-500 ml-1">products</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center text-blue-600">
                                                <TrendingUp className="h-4 w-4 mr-1" />
                                                <span className="font-medium">{seller.sales_count || 0}</span>
                                                <span className="text-xs text-gray-500 ml-1">completed</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center text-green-600 font-semibold">
                                                <DollarSign className="h-4 w-4 mr-1" />
                                                {formatPrice(seller.total_revenue || 0)}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={getStatusBadgeVariant(seller.is_active)}
                                                   className="flex items-center w-fit">
                                                {getStatusIcon(seller.is_active)}
                                                <span className="ml-1">
                                                    {seller.is_active ? 'Active' : 'Inactive'}
                                                </span>
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center text-gray-600">
                                                <Calendar className="h-4 w-4 mr-1" />
                                                <span className="text-sm">{formatDate(seller.created_at)}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center space-x-2">
                                                {/* Quick Actions for Pending Sellers */}
                                                {variant === "pending" && (
                                                    <>
                                                        <Link
                                                            href={route('admin.sellers.show', seller.id)}
                                                            className="inline-flex items-center px-2 py-1 text-xs font-medium text-blue-700 bg-blue-100 rounded-md hover:bg-blue-200 transition-colors"
                                                        >
                                                            <Eye className="h-3 w-3 mr-1" />
                                                            Review
                                                        </Link>
                                                        {seller.profile && (
                                                            <Link
                                                                href={route('admin.sellers.toggle-approval', seller.id)}
                                                                method="patch"
                                                                as="button"
                                                                className="inline-flex items-center px-2 py-1 text-xs font-medium text-white bg-green-600 rounded-md hover:bg-green-700 transition-colors"
                                                            >
                                                                <CheckCircle className="h-3 w-3 mr-1" />
                                                                Approve
                                                            </Link>
                                                        )}
                                                    </>
                                                )}
                                                
                                                {/* Dropdown Menu */}
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost"
                                                                className={`h-8 w-8 p-0 hover:${variant === "pending" ? "bg-yellow-100" : "bg-emerald-100"}`}>
                                                            <MoreHorizontal className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end" className="w-48">
                                                        <DropdownMenuItem asChild>
                                                            <Link href={route('admin.sellers.show', seller.id)}
                                                                  className="flex items-center">
                                                                <Eye className="h-4 w-4 mr-2" />
                                                                View Details
                                                            </Link>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem asChild>
                                                            <Link href={route('admin.users.edit', seller.id)}
                                                                  className="flex items-center">
                                                                <Edit className="h-4 w-4 mr-2" />
                                                                Edit User
                                                            </Link>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator />
                                                        
                                                        {/* Approval Toggle */}
                                                        {seller.profile && (
                                                            <DropdownMenuItem asChild>
                                                                <Link
                                                                    href={route('admin.sellers.toggle-approval', seller.id)}
                                                                    method="patch"
                                                                    as="button"
                                                                    className="flex items-center w-full"
                                                                >
                                                                    {seller.profile.is_approved ? (
                                                                        <>
                                                                            <UserX className="h-4 w-4 mr-2 text-red-600" />
                                                                            <span className="text-red-600">Revoke Approval</span>
                                                                        </>
                                                                    ) : (
                                                                        <>
                                                                            <UserCheck className="h-4 w-4 mr-2 text-green-600" />
                                                                            <span className="text-green-600">Approve Seller</span>
                                                                        </>
                                                                    )}
                                                                </Link>
                                                            </DropdownMenuItem>
                                                        )}
                                                        
                                                        {/* Status Toggle */}
                                                        <DropdownMenuItem asChild>
                                                            <Link
                                                                href={route('admin.sellers.toggle-status', seller.id)}
                                                                method="patch"
                                                                as="button"
                                                                className="flex items-center w-full"
                                                            >
                                                                {seller.is_active ? (
                                                                    <>
                                                                        <XCircle className="h-4 w-4 mr-2 text-red-600" />
                                                                        <span className="text-red-600">Deactivate</span>
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                        <CheckCircle className="h-4 w-4 mr-2 text-green-600" />
                                                                        <span className="text-green-600">Activate</span>
                                                                    </>
                                                                )}
                                                            </Link>
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    );

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold text-emerald-800">Sellers Management</h2>
                        <div className="text-sm text-emerald-600">
                            {sellers.total} total sellers • {approvedSellers.length} approved • {pendingSellers.length} pending
                        </div>
                    </div>
                </div>
            }
        >
            <Head title="Sellers Management" />

            <div className="space-y-6">
                {/* Filters */}
                <Card className="border-emerald-200">
                    <CardHeader className="bg-emerald-50 border-b border-emerald-200">
                        <div className="flex items-center space-x-2">
                            <Filter className="h-5 w-5 text-emerald-600" />
                            <h3 className="text-lg font-semibold text-emerald-800">Filters</h3>
                        </div>
                    </CardHeader>
                    <CardContent className="p-6">
                        <form onSubmit={handleFilter} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div>
                                <Label htmlFor="search" className="text-emerald-700">Search</Label>
                                <div className="relative">
                                    <Search className="absolute left-3 top-3 h-4 w-4 text-emerald-400" />
                                    <Input
                                        id="search"
                                        type="text"
                                        placeholder="Search sellers or business..."
                                        value={data.search}
                                        onChange={(e) => setData('search', e.target.value)}
                                        className="pl-10 border-emerald-300 focus:border-emerald-500"
                                    />
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="approval_status" className="text-emerald-700">Approval Status</Label>
                                <Select 
                                    value={data.approval_status === null || data.approval_status === undefined ? '' : data.approval_status.toString()}
                                    onValueChange={(value) => setData('approval_status', value)}
                                >
                                    <SelectTrigger className="border-emerald-300 focus:border-emerald-500">
                                        <SelectValue placeholder="Select approval status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem defaultValue="">All Approval Status</SelectItem>
                                        <SelectItem value="1">Approved</SelectItem>
                                        <SelectItem value="0">Pending</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div>
                                <Label htmlFor="status" className="text-emerald-700">Account Status</Label>
                                <Select 
                                    value={data.status === null || data.status === undefined ? '' : data.status.toString()}
                                    onValueChange={(value) => setData('status', value === '' ? '' : value === 'true')}
                                >
                                    <SelectTrigger className="border-emerald-300 focus:border-emerald-500">
                                        <SelectValue placeholder="Select account status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem defaultValue="">All Account Status</SelectItem>
                                        <SelectItem value="true">Active</SelectItem>
                                        <SelectItem value="false">Inactive</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="flex items-end space-x-2">
                                <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700">
                                    <Search className="h-4 w-4 mr-2" />
                                    Apply Filters
                                </Button>
                                <Button type="button" variant="outline" onClick={clearFilters}
                                        className="border-emerald-300 text-emerald-700 hover:bg-emerald-50">
                                    <RefreshCw className="h-4 w-4 mr-2" />
                                    Clear
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                {/* Pending Sellers - Show First for Priority */}
                {pendingSellers.length > 0 && (
                    renderSellersTable(pendingSellers, "Pending Approval", "pending")
                )}

                {/* Approved Sellers */}
                {approvedSellers.length > 0 && (
                    renderSellersTable(approvedSellers, "Approved Sellers", "approved")
                )}

                {/* Show message if no sellers */}
                {sellers.data.length === 0 && (
                    <Card className="border-gray-200">
                        <CardContent className="p-12 text-center">
                            <Users className="mx-auto h-12 w-12 text-gray-400" />
                            <h3 className="mt-2 text-sm font-medium text-gray-900">No sellers found</h3>
                            <p className="mt-1 text-sm text-gray-500">
                                No sellers match your current filters.
                            </p>
                        </CardContent>
                    </Card>
                )}

                {/* Pagination */}
                {sellers.last_page > 1 && (
                    <div className="flex items-center justify-between px-6 py-4 bg-white rounded-lg shadow border border-emerald-200">
                        <div className="text-sm text-gray-600">
                            Showing {sellers.from} to {sellers.to} of {sellers.total} results
                        </div>
                        <div className="flex space-x-2">
                            {sellers.links.map((link, index) => (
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
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}