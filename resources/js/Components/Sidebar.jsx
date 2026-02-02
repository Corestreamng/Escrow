import { useState, useEffect } from 'react';
            import { Link, usePage } from '@inertiajs/react';
            import {
                Users, Package, Home, LayoutDashboard, ChevronLeft, ChevronRight,
                LogOut, User, X, PlusCircle, ShoppingCart, Settings, BarChart3, FolderOpen, Database
            } from 'lucide-react';
            import { Button } from '@/components/ui/button';
            import { cn } from '@/lib/utils';

            export default function Sidebar({ showSidebar = true, collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
                const { auth, url } = usePage().props;
                const user = auth.user;

                // Helper function to check user role
                const hasRole = (role) => {
                    return user.roles && user.roles.some(r => r.name === role);
                };

                // Close mobile sidebar when route changes
                useEffect(() => {
                    const handleRouteChange = () => setMobileOpen?.(false);
                    document.addEventListener('inertia:navigate', handleRouteChange);
                    return () => document.removeEventListener('inertia:navigate', handleRouteChange);
                }, [setMobileOpen]);

                // Auto-collapse on smaller screens
                useEffect(() => {
                    const handleResize = () => {
                        if (window.innerWidth < 1024) {
                            setCollapsed?.(true);
                        }
                    };

                    handleResize();
                    window.addEventListener('resize', handleResize);
                    return () => window.removeEventListener('resize', handleResize);
                }, [setCollapsed]);

                // Define navigation items
                const navigationItems = [
                    {
                        title: "Dashboard",
                        icon: <LayoutDashboard size={20} />,
                        href: route('dashboard'),
                        active: route().current('dashboard'),
                        showTo: () => true,
                    },
                    {
                        title: "Add Product",
                        icon: <PlusCircle size={20} />,
                        href: route('products.create'),
                        active: route().current('products.create'),
                        showTo: () => hasRole('seller'),
                    },
                    {
                        title: "Add Product",
                        icon: <PlusCircle size={20} />,
                        href: route('admin.products.create'),
                        active: route().current('admin.products.create'),
                        showTo: () => hasRole('admin'),
                    },
                    {
                        title: "Manage Users",
                        icon: <Users size={20} />,
                        href: route('admin.users'),
                        active: route().current('admin.users*'),
                        showTo: () => hasRole('admin'),
                    },
                    {
                        title: "Manage Sellers",
                        icon: <Users size={20} />,
                        href: route('admin.sellers'),
                        active: route().current('admin.sellers*'),
                        showTo: () => hasRole('admin'),
                    },
                    {
                        title:"Database View",
                        icon: <Database size={20} />,
                        href: route('admin.seller.database'),
                        active: route().current('admin.seller.database'),
                        showTo:() => hasRole('admin')
                    },
                    {
                        title: "Manage Products",
                        icon: <Package size={20} />,
                        href: route('admin.products'),
                        active: route().current('admin.products*'),
                        showTo: () => hasRole('admin'),
                    },
                    {
                        title: "Categories",
                        icon: <FolderOpen size={20} />,
                        href: route('admin.categories'),
                        active: route().current('admin.categories*'),
                        showTo: () => hasRole('admin'),
                    },
                    {
                        title: "Subcategories",
                        icon: <FolderOpen size={20} />,
                        href: route('admin.subcategories'),
                        active: route().current('admin.subcategories*'),
                        showTo: () => hasRole('admin'),
                    },
                    {
                        title: "Analytics",
                        icon: <BarChart3 size={20} />,
                        href: route('admin.analytics'),
                        active: route().current('admin.analytics*'),
                        showTo: () => hasRole('admin'),
                    },
                    {
                        title: "Manage Products",
                        icon: <Package size={20} />,
                        href: route('products.seller.index'),
                        active: route().current('products.seller.index'),
                        showTo: () => hasRole('seller'),
                    },

                    {
                        title: "Profile",
                        icon: <User size={20} />,
                        href: route('seller.profile.edit'),
                        active: route().current('seller.profile.edit'),
                        showTo: () => hasRole('seller'),
                    },
                    // {
                    //     'title': "Manage Lead",
                    //     'icon': <ShoppingCart size={20} />,
                    //     'href': route('admin.sales.index'),
                    //     'active': route().current('admin.sales.index'),
                    //     'showTo': () => hasRole('admin'),
                    // }
                ];

                if (!showSidebar) return null;

                return (
                    <aside
                        className={cn(
                            "fixed left-0 top-0 z-40 h-full bg-white border-r border-emerald-200 shadow-xl transition-all duration-300 ease-in-out",
                            "flex flex-col",
                            // Desktop behavior
                            collapsed ? "w-16" : "w-64",
                            // Mobile behavior
                            "md:translate-x-0",
                            mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
                        )}
                    >
                        {/* Logo and collapse button */}
                        <div className="flex items-center justify-between h-16 px-4 border-b border-emerald-200 bg-gradient-to-r from-emerald-50 to-emerald-100 flex-shrink-0">
                            <Link
                                href={route('dashboard')}
                                className={cn(
                                    "flex items-center space-x-2 transition-all duration-200",
                                    collapsed && "md:justify-center"
                                )}
                            >
                                <div className="h-8 w-8 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-lg flex items-center justify-center shadow-sm">
                                    <Home className="h-5 w-5 text-white" />
                                </div>
                                {!collapsed && (
                                    <span className="font-bold text-lg text-emerald-800 md:block">
                                        EscrowTrustly
                                    </span>
                                )}
                            </Link>

                            {/* Desktop collapse button */}
                            <Button
                                variant="ghost"
                                size="sm"
                                className="hidden md:flex h-8 w-8 p-0 hover:bg-emerald-100 text-emerald-600"
                                onClick={() => setCollapsed?.(!collapsed)}
                            >
                                {collapsed ?
                                    <ChevronRight className="h-4 w-4" /> :
                                    <ChevronLeft className="h-4 w-4" />
                                }
                            </Button>

                            {/* Mobile close button */}
                            <Button
                                variant="ghost"
                                size="sm"
                                className="md:hidden h-8 w-8 p-0 hover:bg-emerald-100 text-emerald-600"
                                onClick={() => setMobileOpen?.(false)}
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        </div>

                        {/* Navigation */}
                        <nav className="flex-1 overflow-y-auto p-3 space-y-1 bg-gradient-to-b from-white to-emerald-50/30">
                            {navigationItems.map((item, index) => (
                                item.showTo() && (
                                    <Link
                                        key={index}
                                        href={item.href}
                                        className={cn(
                                            "flex items-center rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200",
                                            "hover:bg-emerald-50 hover:scale-[1.02] active:scale-[0.98]",
                                            item.active
                                                ? "bg-emerald-100 text-emerald-800 border-r-2 border-emerald-500 shadow-sm"
                                                : "text-gray-700 hover:text-emerald-700",
                                            collapsed && "md:justify-center md:px-2"
                                        )}
                                    >
                                        <span className={cn(
                                            "flex-shrink-0 transition-colors",
                                            item.active ? "text-emerald-600" : "text-gray-500"
                                        )}>
                                            {item.icon}
                                        </span>
                                        {!collapsed && (
                                            <span className="ml-3 md:block">{item.title}</span>
                                        )}

                                        {/* Active indicator for collapsed mode */}
                                        {collapsed && item.active && (
                                            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-emerald-500 rounded-r hidden md:block" />
                                        )}
                                    </Link>
                                )
                            ))}
                        </nav>

                        {/* User profile section */}
                        <div className="border-t border-emerald-200 p-3 bg-gradient-to-r from-emerald-50 to-white flex-shrink-0">
                            <div className={cn(
                                "flex items-center space-x-3 mb-3",
                                collapsed && "md:flex-col md:space-x-0 md:space-y-2"
                            )}>
                                <div className="h-9 w-9 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-full flex items-center justify-center flex-shrink-0 ring-2 ring-emerald-200">
                                    <span className="text-white text-sm font-medium">
                                        {user.name.charAt(0).toUpperCase()}
                                    </span>
                                </div>
                                {!collapsed && (
                                    <div className="flex-1 min-w-0 md:block">
                                        <p className="text-sm font-medium text-gray-900 truncate">
                                            {user.name}
                                        </p>
                                        <p className="text-xs text-emerald-600 truncate font-medium">
                                            {user.roles?.[0]?.name || 'User'}
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* User actions */}
                            <div className={cn(
                                "space-y-1",
                                collapsed && "md:flex md:flex-col md:items-center md:space-y-1"
                            )}>
                                <Link
                                    href={route('profile.edit')}
                                    className={cn(
                                        "flex items-center rounded-md px-2 py-1.5 text-xs text-emerald-700 hover:bg-emerald-100 transition-colors",
                                        collapsed && "md:justify-center md:w-8 md:h-8 md:p-0"
                                    )}
                                >
                                    <Settings className="h-4 w-4 flex-shrink-0" />
                                    {!collapsed && <span className="ml-2 md:block">Settings</span>}
                                </Link>

                                <Link
                                    href={route('logout')}
                                    method="post"
                                    as="button"
                                    className={cn(
                                        "w-full flex items-center rounded-md px-2 py-1.5 text-xs text-red-600 hover:bg-red-50 transition-colors",
                                        collapsed && "md:justify-center md:w-8 md:h-8 md:p-0"
                                    )}
                                >
                                    <LogOut className="h-4 w-4 flex-shrink-0" />
                                    {!collapsed && <span className="ml-2 md:block">Logout</span>}
                                </Link>
                            </div>
                        </div>
                    </aside>
                );
            }
