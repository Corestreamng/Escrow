import ApplicationLogo from '@/Components/ApplicationLogo';
import Dropdown from '@/Components/Dropdown';
import NavLink from '@/Components/NavLink';
import ResponsiveNavLink from '@/Components/ResponsiveNavLink';
import Sidebar from '@/Components/Sidebar.jsx';
import {Link, usePage} from '@inertiajs/react';
import {useState, useEffect} from 'react';
import { Search, Menu, X, ChevronDown} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import { Toaster } from 'sonner';

export default function AuthenticatedLayout({header, children, showSidebar = true}) {
    const user = usePage().props.auth.user;
    const [showingNavigationDropdown, setShowingNavigationDropdown] = useState(false);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(false);
    const [showSearch, setShowSearch] = useState(false);

    // Check if screen is mobile size
    useEffect(() => {
        const checkScreenSize = () => {
            setIsMobile(window.innerWidth < 768);
            if (window.innerWidth >= 768) {
                setShowSearch(false);
            }
        };
        
        checkScreenSize();
        window.addEventListener('resize', checkScreenSize);
        
        return () => {
            window.removeEventListener('resize', checkScreenSize);
        };
    }, []);

    // Helper function to check user role
    const hasRole = (role) => {
        return user.roles && user.roles.some(r => r.slug === role);
    };

    // Calculate the main content margin based on sidebar state
    const getMainContentMargin = () => {
        if (!showSidebar) return '';
        if (isMobile) return '';
        return sidebarCollapsed ? 'md:ml-16' : 'md:ml-64';
    };

    const toggleSearch = () => {
        setShowSearch(!showSearch);
    };

    return (
        <div className="min-h-screen bg-emerald-50 flex flex-col">
            {/* Mobile overlay for when sidebar is open */}
            {showSidebar && mobileMenuOpen && (
                <div
                    className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden"
                    onClick={() => setMobileMenuOpen(false)}
                />
            )}

            {/* Sidebar component (for non-mobile) */}
            {showSidebar && (
                <Sidebar
                    showSidebar={showSidebar}
                    collapsed={sidebarCollapsed}
                    setCollapsed={setSidebarCollapsed}
                    mobileOpen={mobileMenuOpen}
                    setMobileOpen={setMobileMenuOpen}
                />
            )}

            {/* Main content wrapper */}
            <div className={`flex-1 flex flex-col transition-all duration-300 ${getMainContentMargin()}`}>
                {/* Top navigation bar */}
                <nav className="sticky top-0 z-30 border-b border-emerald-200 bg-white/95 backdrop-blur-lg shadow-sm">
                    <div className="px-4 sm:px-6 lg:px-8">
                        <div className="flex h-16 justify-between items-center">
                            {/* Left side - Mobile menu button and Logo for non-sidebar mode */}
                            <div className="flex items-center space-x-2 flex-shrink-0">
                                {/* Mobile menu button for sidebar mode */}
                                {showSidebar && (
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="md:hidden p-2 hover:bg-emerald-50 text-emerald-700"
                                        onClick={() => setMobileMenuOpen(true)}
                                    >
                                        <Menu className="h-5 w-5"/>
                                    </Button>
                                )}

                                {/* Logo for non-sidebar mode */}
                                {!showSidebar && (
                                    <Link href="/" className="flex items-center">
                                        <ApplicationLogo className="h-8 w-auto"/>
                                    </Link>
                                )}

                                {/* Desktop navigation for non-sidebar mode */}
                                {!showSidebar && (
                                    <div className="hidden md:ml-6 md:flex md:space-x-6">
                                        <NavLink
                                            href={route('dashboard')}
                                            active={route().current('dashboard')}
                                            className="text-emerald-700 hover:text-emerald-800 border-emerald-500"
                                        >
                                            Dashboard
                                        </NavLink>
                                    </div>
                                )}
                                
                                {/* Mobile search toggle */}
                                {isMobile && (
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="p-2 hover:bg-emerald-50 text-emerald-700 md:hidden"
                                        onClick={toggleSearch}
                                    >
                                        <Search className="h-5 w-5"/>
                                    </Button>
                                )}
                            </div>

                            {/* Center - Search bar for larger screens when sidebar is shown */}
                            {showSidebar && (
                                <div className={`${isMobile && !showSearch ? 'hidden' : 'flex'} transition-all duration-300 ${
                                    isMobile && showSearch 
                                    ? 'fixed top-0 left-0 right-0 p-4 bg-white z-50 h-16 border-b shadow-sm' 
                                    : 'hidden md:flex flex-1 max-w-lg mx-auto'
                                }`}>
                                    <div className="relative w-full flex items-center">
                                        {isMobile && showSearch && (
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="p-2 mr-2 hover:bg-emerald-50 text-emerald-700"
                                                onClick={toggleSearch}
                                            >
                                                <X className="h-5 w-5"/>
                                            </Button>
                                        )}
                                        <Search
                                            className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-emerald-400"/>
                                        <Input
                                            type="search"
                                            placeholder="Search products, users..."
                                            className="pl-10 w-full bg-emerald-50/50 border-emerald-200 focus:bg-white focus:border-emerald-500 focus:ring-emerald-500"
                                        />
                                    </div>
                                </div>
                            )}

                            {/* Right side - User menu and notifications */}
                            <div className="flex items-center space-x-2">
                                

                                {/* User dropdown */}
                                <div className="relative">
                                    <Dropdown>
                                        <Dropdown.Trigger>
                                            <div
                                                className="flex items-center cursor-pointer p-2 rounded-lg hover:bg-emerald-50 transition-colors">
                                                <div
                                                    className="h-8 w-8 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-full flex items-center justify-center ring-2 ring-emerald-200 flex-shrink-0">
                                                    <span className="text-white text-sm font-medium">
                                                        {user.name.charAt(0).toUpperCase()}
                                                    </span>
                                                </div>
                                                <div className="hidden md:block text-left ml-2 mr-1">
                                                    <div className="text-sm font-medium text-gray-900 truncate max-w-[120px]">
                                                        {user.name}
                                                    </div>
                                                    <div className="text-xs text-emerald-600 font-medium">
                                                        {user.roles?.[0]?.name || 'User'}
                                                    </div>
                                                </div>
                                                <ChevronDown
                                                    className="h-4 w-4 text-emerald-500 hidden md:block flex-shrink-0"
                                                />
                                            </div>
                                        </Dropdown.Trigger>

                                        <Dropdown.Content className="border-emerald-200 w-48">
                                            <Dropdown.Link href={route('profile.edit')}>
                                                Profile
                                            </Dropdown.Link>
                                            <Dropdown.Link href={route('dashboard')}>
                                                Dashboard
                                            </Dropdown.Link>
                                            
                                            {hasRole('seller') && (
                                                <Dropdown.Link href={route('products.seller.index')}>
                                                    My Products
                                                </Dropdown.Link>
                                            )}
                                            
                                            {hasRole('admin') && (
                                                <Dropdown.Link href={route('admin.dashboard')}>
                                                    Admin Panel
                                                </Dropdown.Link>
                                            )}
                                            
                                            <hr className="my-1 border-emerald-200"/>
                                            <Dropdown.Link
                                                href={route('logout')}
                                                method="post"
                                                as="button"
                                                className="text-red-600 hover:bg-red-50"
                                            >
                                                Log Out
                                            </Dropdown.Link>
                                        </Dropdown.Content>
                                    </Dropdown>
                                </div>

                                {/* Mobile menu button for non-sidebar mode */}
                                {!showSidebar && (
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="md:hidden p-2 hover:bg-emerald-50 text-emerald-700"
                                        onClick={() => setShowingNavigationDropdown(!showingNavigationDropdown)}
                                    >
                                        {showingNavigationDropdown ? (
                                            <X className="h-6 w-6" />
                                        ) : (
                                            <Menu className="h-6 w-6" />
                                        )}
                                    </Button>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Mobile menu for non-sidebar mode */}
                    {!showSidebar && (
                        <div
                            className={(showingNavigationDropdown ? 'block' : 'hidden') + ' md:hidden border-t border-emerald-200 bg-emerald-50'}>
                            <div className="space-y-1 pb-3 pt-2 px-4">
                                <ResponsiveNavLink
                                    href={route('dashboard')}
                                    active={route().current('dashboard')}
                                    className="text-emerald-700 hover:bg-emerald-100"
                                >
                                    Dashboard
                                </ResponsiveNavLink>
                                
                                {hasRole('seller') && (
                                    <ResponsiveNavLink
                                        href={route('products.seller.index')}
                                        active={route().current('products.seller.index')}
                                        className="text-emerald-700 hover:bg-emerald-100"
                                    >
                                        My Products
                                    </ResponsiveNavLink>
                                )}
                                
                                {hasRole('admin') && (
                                    <ResponsiveNavLink
                                        href={route('admin.dashboard')}
                                        active={route().current('admin.dashboard')}
                                        className="text-emerald-700 hover:bg-emerald-100"
                                    >
                                        Admin Panel
                                    </ResponsiveNavLink>
                                )}
                                
                                <ResponsiveNavLink
                                    href={route('profile.edit')}
                                    active={route().current('profile.edit')}
                                    className="text-emerald-700 hover:bg-emerald-100"
                                >
                                    Profile
                                </ResponsiveNavLink>
                                
                                <ResponsiveNavLink
                                    href={route('logout')}
                                    method="post"
                                    as="button"
                                    className="text-red-600 hover:bg-red-100"
                                >
                                    Log Out
                                </ResponsiveNavLink>
                            </div>
                        </div>
                    )}
                </nav>

                {/* Page header */}
                {header && (
                    <header className="bg-white shadow-sm border-b border-emerald-200">
                        <div className="px-4 py-6 sm:px-6 lg:px-8">
                            {header}
                        </div>
                    </header>
                )}

                {/* Main content */}
                <main className="flex-1">
                     <Toaster position="top-right" richColors />
                    <div className="px-4 py-6 sm:px-6 lg:px-8">
                        {children}
                    </div>
                </main>

                {/* Footer for authenticated layout */}
                <footer className="bg-white border-t border-emerald-200 py-4 mt-auto">
                    <div className="px-4 sm:px-6 lg:px-8">
                        <div className="text-center">
                            <p className="text-xs text-gray-500">
                                © 2024 EscrowTrustly. Secure trading made simple.
                            </p>
                        </div>
                    </div>
                </footer>
            </div>
        </div>
    );
}