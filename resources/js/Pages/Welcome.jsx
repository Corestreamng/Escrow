import { Head, Link, router } from '@inertiajs/react';
import { useState, useEffect, useCallback, useRef } from 'react';
import ApplicationLogo from "@/Components/ApplicationLogo.jsx";
import { Search, ShoppingCart, User, History, Settings, LogOut, Grid3X3, List, ChevronDown, MapPin, X, Menu } from 'lucide-react';

export default function Welcome({ auth, stats = [], categories = [], products = { data: [], total: 0, links: [], last_page: 1 }, locations = [], filters = {} }) {
    const [viewMode, setViewMode] = useState('grid');
    const [searchTerm, setSearchTerm] = useState(filters?.search || '');
    const [selectedCategory, setSelectedCategory] = useState(filters?.category || '');
    const [locationInput, setLocationInput] = useState(filters?.location || '');
    const [showMobileFilters, setShowMobileFilters] = useState(false);
    const [showMobileSearch, setShowMobileSearch] = useState(false);
    const searchDebounceTimer = useRef(null);

    // Debounced search function
    const debounce = (func, wait) => {
        return function executedFunction(...args) {
            if (searchDebounceTimer.current) {
                clearTimeout(searchDebounceTimer.current);
            }
            searchDebounceTimer.current = setTimeout(() => func(...args), wait);
        };
    };

    const performSearch = useCallback(
        debounce((options = {}) => {
            const params = {};
            
            const searchValue = options.search !== undefined ? options.search : searchTerm;
            const categoryValue = options.category !== undefined ? options.category : selectedCategory;
            const locationValue = options.location !== undefined ? options.location : locationInput;
            
            if (searchValue) params.search = searchValue;
            if (categoryValue) params.category = categoryValue;
            if (locationValue) params.location = locationValue;

            router.get(route('home'), params, {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            });
        }, 500),
        [searchTerm, selectedCategory, locationInput]
    );

    useEffect(() => {
        const isInitialLoad = searchTerm === (filters?.search || '') && selectedCategory === (filters?.category || '');
        if (!isInitialLoad) {
            performSearch();
        }
    }, [searchTerm, selectedCategory]);

    useEffect(() => {
        const isInitialLoad = locationInput === (filters?.location || '');
        if (!isInitialLoad) {
            performSearch({ location: locationInput });
        }
    }, [locationInput]);

    const navigateToPage = (url) => {
        const params = {};
        if (searchTerm) params.search = searchTerm;
        if (selectedCategory) params.category = selectedCategory;
        if (locationInput) params.location = locationInput;

        router.get(url, params, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const viewProduct = (productId) => {
        router.get(route('products.show', productId));
    };

    const clearFilters = () => {
        setSearchTerm('');
        setSelectedCategory('');
        setLocationInput('');
        setShowMobileFilters(false);
        router.get(route('home'));
    };

    const hasActiveFilters = searchTerm || selectedCategory || locationInput;

    return (
        <>
            <Head title="EscrowTrustly - Secure Marketplace" />

            <div className="min-h-screen bg-white">
                {/* Responsive Header */}
                <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
                    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
                        <div className="flex justify-between items-center h-14 sm:h-16">
                            {/* Logo */}
                            <Link href={route('home')} className="flex items-center flex-shrink-0">
                                <ApplicationLogo className="h-8 sm:h-10 w-auto" />
                            </Link>

                            {/* Desktop Search Bar */}
                            <div className="hidden md:flex flex-1 max-w-lg mx-6 lg:mx-8">
                                <div className="relative w-full">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                    <input
                                        type="text"
                                        placeholder="Search products..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm"
                                    />
                                    {searchTerm && (
                                        <button
                                            type="button"
                                            onClick={() => setSearchTerm('')}
                                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                        >
                                            <X className="h-4 w-4" />
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Mobile Search Toggle */}
                            <button
                                onClick={() => setShowMobileSearch(!showMobileSearch)}
                                className="md:hidden p-2 text-gray-600 hover:text-emerald-600"
                            >
                                <Search className="h-5 w-5" />
                            </button>

                            {/* Auth Section */}
                            <div className="flex items-center space-x-2 sm:space-x-4">
                                {auth.user ? (
                                    <Link
                                        href={route('dashboard')}
                                        className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-3 sm:px-6 py-1.5 sm:py-2 rounded-lg sm:rounded-xl text-sm font-medium hover:shadow-lg transition-all duration-200"
                                    >
                                        <span className="hidden sm:inline">Dashboard</span>
                                        <span className="sm:hidden">Go</span>
                                    </Link>
                                ) : (
                                    <div className="flex items-center space-x-2 sm:space-x-3">
                                        <Link href={route('login')} className="text-gray-700 hover:text-emerald-600 font-medium text-sm">
                                            <span className="hidden sm:inline">Sign In</span>
                                            <span className="sm:hidden">Login</span>
                                        </Link>
                                        <Link href={route('register')} className="bg-emerald-600 text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg font-medium hover:bg-emerald-700 transition-colors text-sm">
                                            <span className="hidden sm:inline">Get Started</span>
                                            <span className="sm:hidden">Join</span>
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Mobile Search Expanded */}
                        {showMobileSearch && (
                            <div className="md:hidden pb-3">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                    <input
                                        type="text"
                                        placeholder="Search products..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm"
                                        autoFocus
                                    />
                                    {searchTerm && (
                                        <button
                                            type="button"
                                            onClick={() => setSearchTerm('')}
                                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                        >
                                            <X className="h-4 w-4" />
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </header>

                {/* Responsive Hero */}
                <section className="bg-gradient-to-r from-emerald-50 to-teal-50 py-6 sm:py-8 lg:py-12">
                    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 text-center">
                        <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-1 sm:mb-2">
                            Secure Local Marketplace
                        </h1>
                        <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6">Trade with confidence using our escrow protection</p>

                        {/* Quick Stats - Responsive */}
                        <div className="flex justify-center space-x-4 sm:space-x-8 text-xs sm:text-sm">
                            <div><span className="font-semibold text-emerald-600">{stats.total_products}+</span> Products</div>
                            <div><span className="font-semibold text-emerald-600">{stats.total_users}+</span> Users</div>
                            <div><span className="font-semibold text-emerald-600">{stats.average_rating}★</span> Rating</div>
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
                                    Filters {hasActiveFilters && `(${[searchTerm, selectedCategory, locationInput].filter(Boolean).length})`}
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
                            </div>
                        </div>

                        {/* Category Pills - Responsive (Hidden on Mobile) */}
                        <div className="hidden md:flex space-x-2 sm:space-x-3 overflow-x-auto pb-2 scrollbar-hide">
                            <button
                                onClick={() => setSelectedCategory('')}
                                className={`flex-shrink-0 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium transition-colors ${
                                    selectedCategory === '' ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                            >
                                All
                            </button>
                            {Array.isArray(categories) && categories.map((category) => (
                                <button
                                    key={category.id}
                                    onClick={() => setSelectedCategory(category.id.toString())}
                                    className={`flex-shrink-0 flex items-center space-x-1 sm:space-x-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium transition-colors ${
                                        selectedCategory === category.id.toString() ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                                >
                                    <span className="text-sm sm:text-base">{category.icon}</span>
                                    <span>{category.name}</span>
                                    <span className="text-xs opacity-75">({category.count})</span>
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
                                {selectedCategory || searchTerm || locationInput ? 'Search Results' : 'Latest Products'}
                                <span className="text-xs sm:text-sm font-normal text-gray-500 ml-2">({products.total} found)</span>
                                
                                {locationInput && (
                                    <span className="ml-2 inline-flex items-center px-2 py-1 text-xs font-medium bg-emerald-100 text-emerald-800 rounded-full">
                                        <MapPin className="h-3 w-3 mr-1" />
                                        <span className="max-w-[100px] sm:max-w-none truncate">{locationInput}</span>
                                    </span>
                                )}
                            </h2>
                            
                            {(selectedCategory || searchTerm || locationInput) && (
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
                                            onClick={() => viewProduct(product.id)}
                                            className={`cursor-pointer group ${viewMode === 'grid'
                                                ? "bg-white rounded-lg border border-gray-200 hover:shadow-md transition-shadow overflow-hidden"
                                                : "bg-white rounded-lg border border-gray-200 hover:shadow-md transition-shadow overflow-hidden flex p-2 sm:p-3"
                                            }`}
                                        >
                                            {viewMode === 'grid' ? (
                                                <>
                                                    <div className="aspect-square overflow-hidden bg-gray-50">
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
                                                    </div>
                                                    <div className="p-2 sm:p-3">
                                                        <h3 className="font-medium text-xs sm:text-sm text-gray-900 mb-1 line-clamp-2">{product.title}</h3>
                                                        <p className="text-sm sm:text-lg font-bold text-emerald-600 mb-1">{product.price}</p>
                                                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1">
                                                            <p className="text-xs text-gray-500 truncate">{product.seller.name}</p>
                                                            {product.seller.location && (
                                                                <div className="flex items-center text-xs text-gray-500">
                                                                    <MapPin className="h-3 w-3 mr-1 flex-shrink-0" />
                                                                    <span className="truncate max-w-[100px]">{product.seller.location}</span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </>
                                            ) : (
                                                <>
                                                    <div className="w-16 h-16 sm:w-20 sm:h-20 flex-shrink-0 overflow-hidden bg-gray-50 rounded-lg">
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
                                                    </div>
                                                    <div className="flex-1 ml-2 sm:ml-3 min-w-0">
                                                        <h3 className="font-medium text-sm sm:text-base text-gray-900 mb-1 truncate sm:line-clamp-2">{product.title}</h3>
                                                        <p className="text-xs sm:text-sm text-gray-600 mb-1 sm:mb-2 line-clamp-1 hidden sm:block">{product.description}</p>
                                                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1">
                                                            <div className="flex items-center flex-wrap gap-1 sm:gap-2">
                                                                <p className="text-base sm:text-lg font-bold text-emerald-600">{product.price}</p>
                                                                <span className="hidden sm:inline text-gray-300">•</span>
                                                                <p className="text-xs text-gray-500 truncate max-w-[120px]">{product.seller.name}</p>
                                                            </div>
                                                            {product.seller.location && (
                                                                <div className="flex items-center text-xs text-gray-500">
                                                                    <MapPin className="h-3 w-3 mr-1 flex-shrink-0" />
                                                                    <span className="truncate">{product.seller.location}</span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </>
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
                                                        link.active ? 'bg-emerald-600 text-white' : 'text-gray-500 hover:bg-gray-100'
                                                    } ${!link.url && 'opacity-50 cursor-not-allowed'}`}
                                                    disabled={!link.url}
                                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </>
                        ) : (
                            <div className="text-center py-8 sm:py-12 px-4">
                                <Search className="mx-auto h-10 w-10 sm:h-12 sm:w-12 text-gray-300 mb-3 sm:mb-4" />
                                <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">No products found</h3>
                                <p className="text-sm sm:text-base text-gray-500 mb-4">Try adjusting your search terms or browse all categories</p>
                                {(selectedCategory || searchTerm || locationInput) && (
                                    <button 
                                        onClick={clearFilters}
                                        className="bg-emerald-600 text-white px-4 sm:px-6 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors"
                                    >
                                        Clear Filters
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </section>

                {/* Responsive Footer */}
                <footer className="bg-gray-50 border-t border-gray-200 py-6 sm:py-8">
                    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 text-center">
                        <p className="text-gray-600 text-xs sm:text-sm">
                            &copy; 2024 EscrowTrustly. Secure trading made simple.
                            <a href="https://escrowtrustly.com" className="text-emerald-600 hover:text-emerald-700 ml-1">Learn more</a>
                        </p>
                    </div>
                </footer>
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
            `}</style>
        </>
    );
}