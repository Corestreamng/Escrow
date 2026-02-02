import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState, useEffect, useRef, useCallback } from 'react';
import GuestLayout from '@/Layouts/GuestLayout.jsx';
import { Search, Grid3X3, List, ShoppingCart, X, Filter, ChevronDown, MapPin, Menu } from 'lucide-react';

export default function ProductsIndex({ products, categories, locations = [], filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [selectedCategory, setSelectedCategory] = useState(filters.category || '');
    const [locationInput, setLocationInput] = useState(filters.location || '');
    const [viewMode, setViewMode] = useState('grid');
    const [showMobileFilters, setShowMobileFilters] = useState(false);
    const [showMobileSearch, setShowMobileSearch] = useState(false);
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

            router.get(route('products.index'), params, {
                preserveState: true,
                preserveScroll: true,
                only: ['products', 'filters', 'locations'],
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

    // Handle form submission
    const handleSearch = (e) => {
        if (e) {
            e.preventDefault();
        }
        performSearch();
    };

    // Clear all filters
    const clearFilters = () => {
        setSearch('');
        setSelectedCategory('');
        setLocationInput('');
        setShowMobileFilters(false);

        router.get(route('products.index'), {}, {
            preserveState: true,
        });
    };

    // Navigate between pages
    const navigateToPage = (url) => {
        const urlObj = new URL(url);
        const page = urlObj.searchParams.get('page');

        const params = {};
        if (search) params.search = search;
        if (selectedCategory) params.category = selectedCategory;
        if (locationInput) params.location = locationInput;
        if (page) params.page = page;

        router.get(route('products.index'), params, {
            preserveState: true,
            preserveScroll: true,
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
    const activeLocationDisplay = filters.location || '';

    return (
        <GuestLayout>
            <Head title="Browse Products" />

            <div className="min-h-screen w-full bg-white">
                {/* Responsive Header Section */}
                <section className="bg-gradient-to-r from-emerald-50 to-teal-50 py-6 sm:py-8 lg:py-12 border-b border-gray-100">
                    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
                        <div className="text-center mb-4 sm:mb-6">
                            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-1 sm:mb-2">
                                Browse Products
                            </h1>
                            <p className="text-sm sm:text-base text-gray-600">
                                Discover amazing products from trusted sellers
                            </p>
                        </div>

                        {/* Desktop Search Bar */}
                        <div className="hidden md:block max-w-3xl mx-auto">
                            <form onSubmit={handleSearch} className="flex gap-3">
                                <div className="flex-1 relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                    <input
                                        type="text"
                                        placeholder="Search products..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        className="w-full pl-10 pr-10 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white text-sm"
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
                                
                                <select
                                    value={selectedCategory}
                                    onChange={(e) => setSelectedCategory(e.target.value)}
                                    className="px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white appearance-none min-w-[150px] text-sm"
                                    style={{
                                        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2397a6b3'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
                                        backgroundPosition: 'right 0.5rem center',
                                        backgroundSize: '1.5em 1.5em',
                                        backgroundRepeat: 'no-repeat',
                                        paddingRight: '2.5rem'
                                    }}
                                >
                                    <option value="">All Categories</option>
                                    {categories.map((category) => (
                                        <option key={category.id} value={category.id}>
                                            {category.name}
                                        </option>
                                    ))}
                                </select>

                                <div className="relative">
                                    <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                                    <input
                                        type="text"
                                        placeholder="Location..."
                                        value={locationInput}
                                        onChange={(e) => setLocationInput(e.target.value)}
                                        className="w-[180px] pl-10 pr-8 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white text-sm"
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

                                <button
                                    type="submit"
                                    className="bg-emerald-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-emerald-700 transition-colors flex-shrink-0 text-sm"
                                >
                                    Search
                                </button>
                            </form>
                        </div>

                        {/* Mobile Search Toggle */}
                        <div className="md:hidden">
                            <button
                                onClick={() => setShowMobileSearch(!showMobileSearch)}
                                className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-white border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50"
                            >
                                <Search className="h-4 w-4" />
                                <span className="text-sm font-medium">Search Products</span>
                            </button>

                            {showMobileSearch && (
                                <div className="mt-3 space-y-2">
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                        <input
                                            type="text"
                                            placeholder="Search products..."
                                            value={search}
                                            onChange={(e) => setSearch(e.target.value)}
                                            className="w-full pl-10 pr-10 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white text-sm"
                                            autoFocus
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
                                </div>
                            )}
                        </div>
                    </div>
                </section>

                {/* Responsive Filters Section */}
                <section className="py-3 sm:py-4 lg:py-6 bg-white border-b border-gray-100">
                    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
                        {/* Mobile Filter Button */}
                        <div className="md:hidden mb-3">
                            <button
                                onClick={() => setShowMobileFilters(!showMobileFilters)}
                                className={`w-full flex items-center justify-between px-4 py-2 rounded-lg border ${
                                    hasActiveFilters ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-gray-200 bg-white text-gray-700'
                                }`}
                            >
                                <span className="flex items-center text-sm font-medium">
                                    <Menu className="h-4 w-4 mr-2" />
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
                        </div>

                        {/* Mobile Filters Panel */}
                        {showMobileFilters && (
                            <div className="md:hidden mb-4 p-4 bg-gray-50 rounded-lg space-y-3">
                                {/* Category Select */}
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Category</label>
                                    <select
                                        value={selectedCategory}
                                        onChange={(e) => setSelectedCategory(e.target.value)}
                                        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white"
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

                                {/* View Mode */}
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">View</label>
                                    <div className="flex items-center space-x-2">
                                        <button
                                            onClick={() => setViewMode('grid')}
                                            className={`flex-1 py-2 rounded-md text-sm font-medium ${
                                                viewMode === 'grid' ? 'bg-emerald-600 text-white' : 'bg-white border border-gray-200 text-gray-700'
                                            }`}
                                        >
                                            Grid
                                        </button>
                                        <button
                                            onClick={() => setViewMode('list')}
                                            className={`flex-1 py-2 rounded-md text-sm font-medium ${
                                                viewMode === 'list' ? 'bg-emerald-600 text-white' : 'bg-white border border-gray-200 text-gray-700'
                                            }`}
                                        >
                                            List
                                        </button>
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

                        {/* Desktop Filters */}
                        <div className="hidden md:flex items-center justify-between mb-3 lg:mb-4">
                            <h2 className="text-base lg:text-lg font-semibold text-gray-900">Categories</h2>
                            <div className="flex items-center space-x-3 lg:space-x-4">
                                {/* Location Input - Desktop */}
                                <div className="relative">
                                    <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                                    <input
                                        type="text"
                                        placeholder="Filter by location..."
                                        value={locationInput}
                                        onChange={(e) => setLocationInput(e.target.value)}
                                        className="w-[160px] lg:w-[200px] pl-10 pr-8 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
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

                                <div className="flex items-center space-x-2 border border-gray-200 rounded-lg overflow-hidden">
                                    <button
                                        onClick={() => setViewMode('grid')}
                                        className={`p-2 ${viewMode === 'grid' ? 'bg-emerald-100 text-emerald-600' : 'text-gray-400 hover:text-gray-600'}`}
                                    >
                                        <Grid3X3 className="h-4 w-4" />
                                    </button>
                                    <button
                                        onClick={() => setViewMode('list')}
                                        className={`p-2 ${viewMode === 'list' ? 'bg-emerald-100 text-emerald-600' : 'text-gray-400 hover:text-gray-600'}`}
                                    >
                                        <List className="h-4 w-4" />
                                    </button>
                                </div>

                                {hasActiveFilters && (
                                    <button
                                        onClick={clearFilters}
                                        className="text-xs sm:text-sm text-gray-500 hover:text-emerald-600 flex items-center"
                                    >
                                        <X className="h-3 w-3 mr-1" />
                                        Clear filters
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Category Pills - Responsive (Hidden on Mobile) */}
                        <div className="hidden md:flex space-x-2 sm:space-x-3 overflow-x-auto pb-2 scrollbar-hide">
                            <button
                                onClick={() => {
                                    setSelectedCategory('');
                                    performSearch({ category: '' });
                                }}
                                className={`flex-shrink-0 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium transition-colors ${
                                    selectedCategory === '' ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                            >
                                All
                            </button>
                            {categories.map((category) => (
                                <button
                                    key={category.id}
                                    onClick={() => {
                                        setSelectedCategory(category.id.toString());
                                        performSearch({ category: category.id.toString() });
                                    }}
                                    className={`flex-shrink-0 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium transition-colors ${
                                        selectedCategory === category.id.toString() ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                                >
                                    {category.name}
                                    {category.products_count !== undefined && (
                                        <span className="ml-1 text-xs opacity-75">({category.products_count})</span>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Products Section - Responsive */}
                <section className="py-4 sm:py-6 lg:py-8">
                    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 sm:mb-6 gap-2">
                            <h2 className="text-base sm:text-lg lg:text-xl font-semibold text-gray-900">
                                {hasActiveFilters ? 'Search Results' : 'All Products'}
                                <span className="text-xs sm:text-sm font-normal text-gray-500 ml-2">({products.total} found)</span>
                                {activeLocationDisplay && (
                                    <span className="ml-2 inline-flex items-center px-2 py-1 text-xs font-medium bg-emerald-100 text-emerald-800 rounded-full">
                                        <MapPin className="h-3 w-3 mr-1" />
                                        <span className="max-w-[100px] sm:max-w-none truncate">{activeLocationDisplay}</span>
                                    </span>
                                )}
                            </h2>
                            
                            {(selectedCategory || search || locationInput) && (
                                <button 
                                    onClick={clearFilters}
                                    className="text-xs sm:text-sm text-gray-500 hover:text-emerald-600 flex items-center"
                                >
                                    <X className="h-3 w-3 mr-1" />
                                    Clear filters
                                </button>
                            )}
                        </div>

                        {products.data.length > 0 ? (
                            <>
                                <div className={viewMode === 'grid'
                                    ? "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2 sm:gap-3 lg:gap-4"
                                    : "space-y-2 sm:space-y-3"
                                }>
                                    {products.data.map((product) => (
                                        <div
                                            key={product.id}
                                            className={`bg-white rounded-lg border border-gray-200 hover:shadow-md transition-shadow overflow-hidden ${
                                                viewMode === 'grid' ? "" : "flex p-2 sm:p-3"
                                            }`}
                                        >
                                            {viewMode === 'grid' ? (
                                                <Link href={route('products.show', product.id)} className="group">
                                                    <div className="aspect-square overflow-hidden bg-gray-50 relative">
                                                        {product.image ? (
                                                            <img
                                                                src={`/storage/${product.image}`}
                                                                alt={product.title}
                                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                                                                loading="lazy"
                                                            />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center text-gray-300">
                                                                <ShoppingCart className="w-6 h-6 sm:w-8 sm:h-8" />
                                                            </div>
                                                        )}
                                                        {product.category?.name && (
                                                            <div className="absolute top-2 left-2">
                                                                <span className="px-2 py-1 text-xs font-medium rounded-full bg-emerald-100 text-emerald-700">
                                                                    {product.category.name}
                                                                </span>
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="p-2 sm:p-3">
                                                        <h3 className="font-medium text-xs sm:text-sm text-gray-900 mb-1 line-clamp-2">{product.title}</h3>
                                                        <p className="text-sm sm:text-lg font-bold text-emerald-600 mb-1">₦{Number(product.price).toLocaleString()}</p>
                                                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1">
                                                            <p className="text-xs text-gray-500 truncate">{product.seller?.name}</p>
                                                            {product.seller?.profile && (
                                                                <div className="flex items-center text-xs text-gray-500">
                                                                    <MapPin className="h-3 w-3 mr-1 flex-shrink-0" />
                                                                    <span className="truncate max-w-[100px]">
                                                                        {formatLocation(product.seller.profile)}
                                                                    </span>
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className="mt-2 hidden sm:block">
                                                            <span className="block w-full bg-emerald-600 text-white text-center py-2 rounded-md text-xs font-medium">
                                                                View Details
                                                            </span>
                                                        </div>
                                                    </div>
                                                </Link>
                                            ) : (
                                                <div className="flex w-full">
                                                    <Link 
                                                        href={route('products.show', product.id)}
                                                        className="w-16 h-16 sm:w-20 sm:h-20 flex-shrink-0 overflow-hidden bg-gray-50 rounded-lg"
                                                    >
                                                        {product.image ? (
                                                            <img
                                                                src={`/storage/${product.image}`}
                                                                alt={product.title}
                                                                className="w-full h-full object-cover"
                                                                loading="lazy"
                                                            />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center text-gray-300">
                                                                <ShoppingCart className="w-5 h-5 sm:w-6 sm:h-6" />
                                                            </div>
                                                        )}
                                                    </Link>
                                                    <div className="flex-1 ml-2 sm:ml-3 min-w-0">
                                                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start h-full">
                                                            <div className="flex-1 min-w-0">
                                                                <Link href={route('products.show', product.id)}>
                                                                    <h3 className="font-medium text-sm sm:text-base text-gray-900 mb-1 hover:text-emerald-600 transition-colors truncate sm:line-clamp-2">{product.title}</h3>
                                                                </Link>
                                                                <p className="text-xs sm:text-sm text-gray-600 mb-1 sm:mb-2 line-clamp-1 hidden sm:block">{product.description}</p>
                                                                <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                                                                    <p className="text-base sm:text-lg font-bold text-emerald-600">₦{Number(product.price).toLocaleString()}</p>
                                                                    <span className="text-xs text-gray-500 truncate max-w-[120px]">by {product.seller?.name}</span>
                                                                    {product.category?.name && (
                                                                        <span className="hidden sm:inline px-2 py-1 text-xs font-medium rounded-full bg-emerald-100 text-emerald-700">
                                                                            {product.category.name}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                {product.seller?.profile && (
                                                                    <div className="flex items-center mt-1 text-xs text-gray-500">
                                                                        <MapPin className="h-3 w-3 mr-1 flex-shrink-0" />
                                                                        <span className="truncate">{formatLocation(product.seller.profile)}</span>
                                                                    </div>
                                                                )}
                                                            </div>
                                                            <Link
                                                                href={route('products.show', product.id)}
                                                                className="hidden sm:block mt-0 ml-4 bg-emerald-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-emerald-700 transition-colors"
                                                            >
                                                                View
                                                            </Link>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>

                                {/* Responsive Pagination */}
                                {products.last_page > 1 && (
                                    <div className="flex justify-center mt-6 sm:mt-8">
                                        <div className="flex flex-wrap gap-1 sm:gap-2 justify-center">
                                            {products.links.map((link, index) => (
                                                <button
                                                    key={index}
                                                    onClick={() => link.url && navigateToPage(link.url)}
                                                    className={`px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm rounded-md ${
                                                        link.active ? 'bg-emerald-600 text-white' : link.url ? 'text-gray-700 hover:bg-gray-100' : 'text-gray-400 cursor-not-allowed'
                                                    }`}
                                                    disabled={!link.url}
                                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </>
                        ) : (
                            <div className="text-center py-8 sm:py-12 lg:py-16 px-4">
                                <div className="inline-flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-gray-100 mb-3 sm:mb-4">
                                    <Search className="h-6 w-6 sm:h-8 sm:w-8 text-gray-400" />
                                </div>
                                <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">No products found</h3>
                                <p className="text-sm sm:text-base text-gray-500 mb-4 sm:mb-6 max-w-md mx-auto">
                                    Try adjusting your search terms or browse all categories
                                </p>
                                <button
                                    onClick={clearFilters}
                                    className="bg-emerald-600 text-white px-4 sm:px-6 py-2 rounded-lg font-medium hover:bg-emerald-700 transition-colors inline-flex items-center text-sm"
                                >
                                    <X className="h-4 w-4 mr-2" />
                                    Clear Filters
                                </button>
                            </div>
                        )}
                    </div>
                </section>
            </div>

            {/* Hide scrollbar for category pills */}
            <style jsx>{`
                .scrollbar-hide::-webkit-scrollbar {
                    display: none;
                }
                .scrollbar-hide {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
                
                @media (max-width: 640px) {
                    .xs\\:grid-cols-2 {
                        grid-template-columns: repeat(2, minmax(0, 1fr));
                    }
                }
            `}</style>
        </GuestLayout>
    );
}