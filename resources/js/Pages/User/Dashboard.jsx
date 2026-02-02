import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useState, useEffect, useRef, useCallback } from 'react';
import { Search, ShoppingCart, MapPin, X, Filter, Grid3X3, List } from 'lucide-react';

export default function UserDashboard({ auth, recent_products, categories, locations = [], filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [selectedCategory, setSelectedCategory] = useState(filters.category || '');
    const [locationInput, setLocationInput] = useState(filters.location || '');
    const [viewMode, setViewMode] = useState('grid');
    const [showMobileFilters, setShowMobileFilters] = useState(false);
    const searchDebounceTimer = useRef(null);

    // Debounce function
    const debounce = (func, wait) => {
        return function executedFunction(...args) {
            if (searchDebounceTimer.current) {
                clearTimeout(searchDebounceTimer.current);
            }
            searchDebounceTimer.current = setTimeout(() => func(...args), wait);
        };
    };

    // Debounced search
    const performSearch = useCallback(
        debounce((options = {}) => {
            const searchValue = options.search !== undefined ? options.search : search;
            const categoryValue = options.category !== undefined ? options.category : selectedCategory;
            const locationValue = options.location !== undefined ? options.location : locationInput;

            const params = {};
            if (searchValue) params.search = searchValue;
            if (categoryValue) params.category = categoryValue;
            if (locationValue) params.location = locationValue;

            router.get(route('dashboard'), params, {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            });
        }, 500),
        [search, selectedCategory, locationInput]
    );

    // Trigger search when filters change
    useEffect(() => {
        const isInitialLoad = search === filters.search && selectedCategory === filters.category;
        if (!isInitialLoad) {
            performSearch();
        }
    }, [search, selectedCategory]);

    // Separate effect for location input
    useEffect(() => {
        const isInitialLoad = locationInput === filters.location;
        if (!isInitialLoad) {
            performSearch({ location: locationInput });
        }
    }, [locationInput]);

    // Clear all filters
    const clearFilters = () => {
        setSearch('');
        setSelectedCategory('');
        setLocationInput('');
        setShowMobileFilters(false);

        router.get(route('dashboard'), {}, {
            preserveState: true,
        });
    };

    // Format location from profile
    const formatLocation = (profile) => {
        if (!profile) return null;
        const parts = [profile.city, profile.state, profile.country].filter(Boolean);
        return parts.length > 0 ? parts.join(', ') : null;
    };

    // Check if filters are active
    const hasActiveFilters = search || selectedCategory || locationInput;

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Browse Marketplace
                    </h2>
                    <Link
                        href={route('products.index')}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-2 px-4 rounded-lg transition-colors text-sm"
                    >
                        View All Products
                    </Link>
                </div>
            }
        >
            <Head title="Dashboard" />

            <div className="py-6 sm:py-12">
                <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
                    {/* Search and Filters Section */}
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg mb-6">
                        <div className="p-4 sm:p-6">
                            <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-4">
                                Search Products
                            </h3>

                            {/* Desktop Filters */}
                            <div className="hidden md:grid md:grid-cols-3 gap-4 mb-4">
                                {/* Search Input */}
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                    <input
                                        type="text"
                                        placeholder="Search products..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm"
                                    />
                                    {search && (
                                        <button
                                            type="button"
                                            onClick={() => setSearch('')}
                                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                        >
                                            <X className="h-4 w-4" />
                                        </button>
                                    )}
                                </div>

                                {/* Category Select */}
                                <select
                                    value={selectedCategory}
                                    onChange={(e) => setSelectedCategory(e.target.value)}
                                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm"
                                >
                                    <option value="">All Categories</option>
                                    {categories.map((category) => (
                                        <option key={category.id} value={category.id}>
                                            {category.name}
                                        </option>
                                    ))}
                                </select>

                                {/* Location Input */}
                                <div className="relative">
                                    <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                                    <input
                                        type="text"
                                        placeholder="Filter by location..."
                                        value={locationInput}
                                        onChange={(e) => setLocationInput(e.target.value)}
                                        className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm"
                                    />
                                    {locationInput && (
                                        <button
                                            type="button"
                                            onClick={() => setLocationInput('')}
                                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                        >
                                            <X className="h-4 w-4" />
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Mobile Filter Toggle */}
                            <div className="md:hidden mb-4">
                                <button
                                    onClick={() => setShowMobileFilters(!showMobileFilters)}
                                    className={`w-full flex items-center justify-between px-4 py-2 rounded-lg border ${
                                        hasActiveFilters ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-gray-300 bg-white text-gray-700'
                                    }`}
                                >
                                    <span className="flex items-center text-sm font-medium">
                                        <Filter className="h-4 w-4 mr-2" />
                                        Filters {hasActiveFilters && `(${[search, selectedCategory, locationInput].filter(Boolean).length})`}
                                    </span>
                                    {hasActiveFilters && (
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                clearFilters();
                                            }}
                                            className="text-emerald-600 hover:text-emerald-700"
                                        >
                                            <X className="h-4 w-4" />
                                        </button>
                                    )}
                                </button>

                                {/* Mobile Filters Panel */}
                                {showMobileFilters && (
                                    <div className="mt-3 p-4 bg-gray-50 rounded-lg space-y-3">
                                        {/* Search Input */}
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 mb-1">Search</label>
                                            <div className="relative">
                                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                                <input
                                                    type="text"
                                                    placeholder="Search products..."
                                                    value={search}
                                                    onChange={(e) => setSearch(e.target.value)}
                                                    className="w-full pl-10 pr-10 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                                                />
                                                {search && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setSearch('')}
                                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                                    >
                                                        <X className="h-3 w-3" />
                                                    </button>
                                                )}
                                            </div>
                                        </div>

                                        {/* Category Select */}
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 mb-1">Category</label>
                                            <select
                                                value={selectedCategory}
                                                onChange={(e) => setSelectedCategory(e.target.value)}
                                                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                                            >
                                                <option value="">All Categories</option>
                                                {categories.map((category) => (
                                                    <option key={category.id} value={category.id}>
                                                        {category.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        {/* Location Input */}
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 mb-1">Location</label>
                                            <div className="relative">
                                                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                                                <input
                                                    type="text"
                                                    placeholder="Enter location..."
                                                    value={locationInput}
                                                    onChange={(e) => setLocationInput(e.target.value)}
                                                    className="w-full pl-10 pr-10 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                                                />
                                                {locationInput && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setLocationInput('')}
                                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                                    >
                                                        <X className="h-3 w-3" />
                                                    </button>
                                                )}
                                            </div>
                                        </div>

                                        {hasActiveFilters && (
                                            <button
                                                onClick={clearFilters}
                                                className="w-full py-2 bg-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-300 transition-colors"
                                            >
                                                Clear All Filters
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Active Filters Display */}
                            {hasActiveFilters && (
                                <div className="flex flex-wrap gap-2 items-center">
                                    <span className="text-xs text-gray-600">Active filters:</span>
                                    {search && (
                                        <span className="inline-flex items-center px-2 py-1 text-xs font-medium bg-emerald-100 text-emerald-800 rounded-full">
                                            Search: {search}
                                            <button onClick={() => setSearch('')} className="ml-1 hover:text-emerald-900">
                                                <X className="h-3 w-3" />
                                            </button>
                                        </span>
                                    )}
                                    {selectedCategory && (
                                        <span className="inline-flex items-center px-2 py-1 text-xs font-medium bg-emerald-100 text-emerald-800 rounded-full">
                                            Category: {categories.find(c => c.id == selectedCategory)?.name}
                                            <button onClick={() => setSelectedCategory('')} className="ml-1 hover:text-emerald-900">
                                                <X className="h-3 w-3" />
                                            </button>
                                        </span>
                                    )}
                                    {locationInput && (
                                        <span className="inline-flex items-center px-2 py-1 text-xs font-medium bg-emerald-100 text-emerald-800 rounded-full">
                                            <MapPin className="h-3 w-3 mr-1" />
                                            {locationInput}
                                            <button onClick={() => setLocationInput('')} className="ml-1 hover:text-emerald-900">
                                                <X className="h-3 w-3" />
                                            </button>
                                        </span>
                                    )}
                                    <button
                                        onClick={clearFilters}
                                        className="text-xs text-gray-500 hover:text-emerald-600 underline"
                                    >
                                        Clear all
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Categories Section - Hidden on Mobile */}
                    <div className="hidden md:block bg-white overflow-hidden shadow-sm sm:rounded-lg mb-6">
                        <div className="p-6">
                            <h3 className="text-lg font-medium text-gray-900 mb-4">
                                Browse by Category
                            </h3>
                            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                                {categories.map((category) => (
                                    <button
                                        key={category.id}
                                        onClick={() => setSelectedCategory(category.id.toString())}
                                        className={`p-4 rounded-lg text-center transition-colors ${
                                            selectedCategory === category.id.toString()
                                                ? 'bg-emerald-600 text-white'
                                                : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                                        }`}
                                    >
                                        <span className="text-sm font-medium">
                                            {category.name}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Recent Products */}
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-4 sm:p-6">
                            <div className="flex justify-between items-center mb-4 sm:mb-6">
                                <h3 className="text-base sm:text-lg font-medium text-gray-900">
                                    {hasActiveFilters ? 'Filtered Products' : 'Latest Products'}
                                    <span className="text-sm font-normal text-gray-500 ml-2">
                                        ({recent_products.length} found)
                                    </span>
                                </h3>
                            </div>

                            {recent_products.length > 0 ? (
                                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
                                    {recent_products.map((product) => (
                                        <div
                                            key={product.id}
                                            className="bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-shadow"
                                        >
                                            <Link href={route('products.show', product.id)} className="block">
                                                {product.image ? (
                                                    <img
                                                        src={`/storage/${product.image}`}
                                                        alt={product.title}
                                                        className="w-full h-32 sm:h-48 object-cover rounded-t-lg"
                                                        loading="lazy"
                                                    />
                                                ) : (
                                                    <div className="w-full h-32 sm:h-48 bg-gray-100 rounded-t-lg flex items-center justify-center">
                                                        <ShoppingCart className="h-8 w-8 text-gray-300" />
                                                    </div>
                                                )}
                                                <div className="p-3 sm:p-4">
                                                    <h4 className="font-semibold text-sm sm:text-base text-gray-900 mb-2 line-clamp-2">
                                                        {product.title}
                                                    </h4>
                                                    <p className="text-gray-600 text-xs sm:text-sm mb-3 line-clamp-2 hidden sm:block">
                                                        {product.description}
                                                    </p>
                                                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
                                                        <span className="text-base sm:text-lg font-bold text-emerald-600">
                                                            ₦{Number(product.price).toLocaleString()}
                                                        </span>
                                                        <span className="hidden sm:inline-block bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1 rounded text-sm">
                                                            View Details
                                                        </span>
                                                    </div>
                                                    <div className="mt-2 sm:mt-3 space-y-1">
                                                        <span className="block text-xs text-gray-500">
                                                            by {product.seller?.name || 'Unknown Seller'}
                                                        </span>
                                                        {product.seller?.profile && formatLocation(product.seller.profile) && (
                                                            <div className="flex items-center text-xs text-gray-500">
                                                                <MapPin className="h-3 w-3 mr-1 flex-shrink-0" />
                                                                <span className="truncate">
                                                                    {formatLocation(product.seller.profile)}
                                                                </span>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </Link>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-12">
                                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                                        <Search className="h-8 w-8 text-gray-400" />
                                    </div>
                                    <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
                                    <p className="text-gray-500 mb-6">
                                        {hasActiveFilters
                                            ? 'Try adjusting your filters or search terms'
                                            : 'No products available yet.'}
                                    </p>
                                    {hasActiveFilters && (
                                        <button
                                            onClick={clearFilters}
                                            className="bg-emerald-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-emerald-700 transition-colors"
                                        >
                                            Clear Filters
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
