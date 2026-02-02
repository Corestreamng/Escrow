import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { useState } from 'react';
import {
    TrendingUp,
    Eye,
    MousePointer,
    MessageCircle,
    BarChart3,
    Users,
    Package,
    Filter,
    Calendar
} from 'lucide-react';

export default function AnalyticsIndex({
    auth,
    overviewStats,
    allProducts,
    topProducts,
    categoryStats,
    sellerStats,
    categories,
    sellers,
    filters
}) {
    const [showFilters, setShowFilters] = useState(false);

    const handleFilterChange = (key, value) => {
        const newFilters = { ...filters, [key]: value };
        router.get(route('admin.analytics'), newFilters);
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-NG', {
            style: 'currency',
            currency: 'NGN'
        }).format(amount);
    };

    const getStatusBadge = (value, threshold = 50) => {
        if (value >= threshold) {
            return 'bg-green-100 text-green-800';
        } else if (value >= threshold * 0.5) {
            return 'bg-yellow-100 text-yellow-800';
        } else {
            return 'bg-red-100 text-red-800';
        }
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <div className="flex justify-between items-center">
                    <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                        Product Analytics
                    </h2>
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className="inline-flex items-center px-4 py-2 bg-white border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50"
                    >
                        <Filter className="h-4 w-4 mr-2" />
                        Filters
                    </button>
                </div>
            }
        >
            <Head title="Product Analytics" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-6">

                    {/* Filters */}
                    {showFilters && (
                        <div className="bg-white shadow rounded-lg p-6">
                            <h3 className="text-lg font-medium text-gray-900 mb-4">Filters</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Time Range
                                    </label>
                                    <select
                                        value={filters.range || '30'}
                                        onChange={(e) => handleFilterChange('range', e.target.value)}
                                        className="w-full border border-gray-300 rounded-md px-3 py-2"
                                    >
                                        <option value="7">Last 7 days</option>
                                        <option value="30">Last 30 days</option>
                                        <option value="90">Last 90 days</option>
                                        <option value="365">Last year</option>
                                        <option value="all">All time</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Category
                                    </label>
                                    <select
                                        value={filters.category || ''}
                                        onChange={(e) => handleFilterChange('category', e.target.value)}
                                        className="w-full border border-gray-300 rounded-md px-3 py-2"
                                    >
                                        <option value="">All Categories</option>
                                        {categories.map(category => (
                                            <option key={category.id} value={category.id}>
                                                {category.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Seller
                                    </label>
                                    <select
                                        value={filters.seller || ''}
                                        onChange={(e) => handleFilterChange('seller', e.target.value)}
                                        className="w-full border border-gray-300 rounded-md px-3 py-2"
                                    >
                                        <option value="">All Sellers</option>
                                        {sellers.map(seller => (
                                            <option key={seller.id} value={seller.id}>
                                                {seller.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Overview Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="bg-white rounded-lg shadow p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-500">Total Views</p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        {overviewStats.total_views.toLocaleString()}
                                    </p>
                                </div>
                                <Eye className="h-8 w-8 text-blue-500" />
                            </div>
                        </div>

                        <div className="bg-white rounded-lg shadow p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-500">Buy Clicks</p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        {overviewStats.total_buy_clicks.toLocaleString()}
                                    </p>
                                </div>
                                <MousePointer className="h-8 w-8 text-green-500" />
                            </div>
                        </div>

                        <div className="bg-white rounded-lg shadow p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-500">WhatsApp Clicks</p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        {overviewStats.total_whatsapp_clicks.toLocaleString()}
                                    </p>
                                </div>
                                <MessageCircle className="h-8 w-8 text-emerald-500" />
                            </div>
                        </div>


                    </div>



                    {/* Top Products */}
                    {/* Paginated Product Analytics */}
                    <div className="bg-white rounded-lg shadow">
                        <div className="px-6 py-4 border-b border-gray-200">
                            <h3 className="text-lg font-medium text-gray-900">All Products Analytics</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Product
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Price
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Views
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Buy Clicks
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            WhatsApp Clicks
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Total Clicks
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {allProducts.data.map((product) => (
                                        <tr key={product.id}>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div>
                                                    <div className="text-sm font-medium text-gray-900">
                                                        {product.title}
                                                    </div>
                                                    <div className="text-sm text-gray-500">
                                                        by {product.seller_name} • {product.category_name}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                ₦{Number(product.price).toLocaleString()}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {product.views_count}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {product.buy_clicks_count}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {product.whatsapp_clicks_count}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {product.total_clicks}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {/* Pagination Controls */}
                        <div className="px-6 py-4">
                            <div className="flex justify-between items-center">
                                <button
                                    disabled={!allProducts.prev_page_url}
                                    onClick={() => router.get(allProducts.prev_page_url)}
                                    className={`px-4 py-2 border rounded-md text-sm font-medium ${
                                        allProducts.prev_page_url ? 'text-gray-700 bg-white hover:bg-gray-50' : 'text-gray-400 bg-gray-100 cursor-not-allowed'
                                    }`}
                                >
                                    Previous
                                </button>
                                <span className="text-sm text-gray-500">
                                    Page {allProducts.current_page} of {allProducts.last_page}
                                </span>
                                <button
                                    disabled={!allProducts.next_page_url}
                                    onClick={() => router.get(allProducts.next_page_url)}
                                    className={`px-4 py-2 border rounded-md text-sm font-medium ${
                                        allProducts.next_page_url ? 'text-gray-700 bg-white hover:bg-gray-50' : 'text-gray-400 bg-gray-100 cursor-not-allowed'
                                    }`}
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Category and Seller Performance */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Category Performance */}
                        <div className="bg-white rounded-lg shadow">
                            <div className="px-6 py-4 border-b border-gray-200">
                                <h3 className="text-lg font-medium text-gray-900">Category Performance</h3>
                            </div>
                            <div className="p-6">
                                <div className="space-y-4">
                                    {categoryStats.map((category) => (
                                        <div key={category.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                            <div>
                                                <div className="font-medium text-gray-900">{category.name}</div>
                                                <div className="text-sm text-gray-500">
                                                    {category.product_count} products
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <div className="text-sm font-medium text-gray-900">
                                                    {category.total_views} views
                                                </div>
                                                <div className="text-sm text-gray-500">
                                                    {category.total_buy_clicks} clicks
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Seller Performance */}
                        <div className="bg-white rounded-lg shadow">
                            <div className="px-6 py-4 border-b border-gray-200">
                                <h3 className="text-lg font-medium text-gray-900">Top Sellers</h3>
                            </div>
                            <div className="p-6">
                                <div className="space-y-4">
                                    {sellerStats.map((seller) => (
                                        <div key={seller.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                            <div>
                                                <div className="font-medium text-gray-900">{seller.name}</div>
                                                <div className="text-sm text-gray-500">
                                                    {seller.product_count} products
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <div className="text-sm font-medium text-gray-900">
                                                    {seller.total_views} views
                                                </div>
                                                <div className="text-sm text-gray-500">
                                                    {seller.total_buy_clicks} clicks
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
