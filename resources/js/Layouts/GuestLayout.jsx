import ApplicationLogo from '@/Components/ApplicationLogo';
import { Link, usePage } from '@inertiajs/react';
import { Toaster } from 'sonner';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';

export default function GuestLayout({ children }) {
    const { auth } = usePage().props;
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    return (
        <div className="min-h-screen bg-white flex flex-col">
            <Toaster
                position="top-right"
                richColors
                closeButton
                expand={false}
                duration={4000}
            />
            
            {/* Header */}
            <nav className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-30">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        {/* Logo */}
                        <Link href={route('home')} className="flex items-center space-x-2">
                            <ApplicationLogo className="h-8 w-auto" />
                        </Link>

                        {/* Desktop Navigation */}
                        <div className="hidden md:flex items-center space-x-6">
                            <Link
                                href={route('products.index')}
                                className="text-gray-600 hover:text-emerald-600 font-medium transition-colors text-sm"
                            >
                                Browse Products
                            </Link>

                            {auth.user ? (
                                <div className="flex items-center space-x-4">
                                    <span className="text-sm text-gray-600">
                                        Welcome, {auth.user.name}
                                    </span>
                                    <Link
                                        href={route('dashboard')}
                                        className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors"
                                    >
                                        Dashboard
                                    </Link>
                                </div>
                            ) : (
                                <div className="flex items-center space-x-4">
                                    <Link
                                        href={route('login')}
                                        className="text-gray-600 hover:text-emerald-600 font-medium transition-colors text-sm"
                                    >
                                        Sign In
                                    </Link>
                                    <Link
                                        href={route('register')}
                                        className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors"
                                    >
                                        Get Started
                                    </Link>
                                </div>
                            )}
                        </div>

                        {/* Mobile Menu Button */}
                        <div className="md:hidden flex items-center">
                            <button
                                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                                className="inline-flex items-center justify-center p-2 rounded-md text-gray-500 hover:text-emerald-600 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-emerald-500"
                            >
                                <span className="sr-only">{mobileMenuOpen ? 'Close menu' : 'Open menu'}</span>
                                {mobileMenuOpen ? (
                                    <X className="block h-6 w-6" aria-hidden="true" />
                                ) : (
                                    <Menu className="block h-6 w-6" aria-hidden="true" />
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile Navigation Menu */}
                {mobileMenuOpen && (
                    <div className="md:hidden bg-white border-t border-gray-200 shadow-lg">
                        <div className="px-4 pt-2 pb-3 space-y-1">
                            <Link
                                href={route('products.index')}
                                className="block py-2 px-3 text-base font-medium text-gray-600 hover:bg-gray-50 hover:text-emerald-600 rounded-md"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                Browse Products
                            </Link>

                            {auth.user ? (
                                <>
                                    <div className="py-2 px-3">
                                        <p className="text-sm font-medium text-gray-500">Welcome, {auth.user.name}</p>
                                    </div>
                                    <Link
                                        href={route('dashboard')}
                                        className="block py-2 px-3 text-base font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-md"
                                        onClick={() => setMobileMenuOpen(false)}
                                    >
                                        Dashboard
                                    </Link>
                                </>
                            ) : (
                                <>
                                    <Link
                                        href={route('login')}
                                        className="block py-2 px-3 text-base font-medium text-gray-600 hover:bg-gray-50 hover:text-emerald-600 rounded-md"
                                        onClick={() => setMobileMenuOpen(false)}
                                    >
                                        Sign In
                                    </Link>
                                    <Link
                                        href={route('register')}
                                        className="block py-2 px-3 text-base font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-md"
                                        onClick={() => setMobileMenuOpen(false)}
                                    >
                                        Get Started
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </nav>

            {/* Main Content */}
            <main className="flex-grow flex place-content-center w-full">
                {children}
            </main>

            {/* Footer */}
            <footer className="bg-gray-50 border-t border-gray-200 py-6">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center">
                        <p className="text-sm text-gray-500">
                            © 2024 EscrowTrustly. Secure trading made simple.
                        </p>
                        <div className="mt-2 flex flex-wrap justify-center gap-4 text-xs text-gray-400">
                            <a href="https://escrowtrustly.com/#privacypolicy" className="hover:text-emerald-600 py-1">
                                Privacy Policy
                            </a>
                            <a href="https://escrowtrustly.com/#termsofservice" className="hover:text-emerald-600 py-1">
                                Terms of Service
                            </a>
                            <a href="https://escrowtrustly.com/#support" className="hover:text-emerald-600 py-1">
                                Support
                            </a>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}