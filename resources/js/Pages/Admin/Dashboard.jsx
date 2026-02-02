import { Head, Link } from '@inertiajs/react';
                          import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

                          export default function AdminDashboard({ auth, stats, recentUsers = [], recentProducts =[] }) {
                              return (
                                  <AuthenticatedLayout
                                      user={auth.user}
                                      header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Admin Dashboard</h2>}
                                  >
                                      <Head title="Admin Dashboard" />

                                      <div className="py-12">
                                          <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                                              {/* Stats Grid */}
                                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                                                  <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6">
                                                      <div className="flex items-center">
                                                          <div className="flex-shrink-0">
                                                              <svg className="h-8 w-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                                              </svg>
                                                          </div>
                                                          <div className="ml-5 w-0 flex-1">
                                                              <dl>
                                                                  <dt className="text-sm font-medium text-gray-500 truncate">Total Users</dt>
                                                                  <dd className="text-lg font-medium text-gray-900">{stats.total_users}</dd>
                                                              </dl>
                                                          </div>
                                                      </div>
                                                  </div>

                                                  <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6">
                                                      <div className="flex items-center">
                                                          <div className="flex-shrink-0">
                                                              <svg className="h-8 w-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                                                              </svg>
                                                          </div>
                                                          <div className="ml-5 w-0 flex-1">
                                                              <dl>
                                                                  <dt className="text-sm font-medium text-gray-500 truncate">Total Products</dt>
                                                                  <dd className="text-lg font-medium text-gray-900">{stats.total_products}</dd>
                                                              </dl>
                                                          </div>
                                                      </div>
                                                  </div>

                                                  <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6">
                                                      <div className="flex items-center">
                                                          <div className="flex-shrink-0">
                                                              <svg className="h-8 w-8 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                                                              </svg>
                                                          </div>
                                                          <div className="ml-5 w-0 flex-1">
                                                              <dl>
                                                                  <dt className="text-sm font-medium text-gray-500 truncate">Active Sellers</dt>
                                                                  <dd className="text-lg font-medium text-gray-900">{stats.total_sellers}</dd>
                                                              </dl>
                                                          </div>
                                                      </div>
                                                  </div>

                                                  <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6">
                                                      <div className="flex items-center">
                                                          <div className="flex-shrink-0">
                                                              <svg className="h-8 w-8 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                              </svg>
                                                          </div>
                                                          <div className="ml-5 w-0 flex-1">
                                                              <dl>
                                                                  <dt className="text-sm font-medium text-gray-500 truncate">Active Products</dt>
                                                                  <dd className="text-lg font-medium text-gray-900">{stats.active_products}</dd>
                                                              </dl>
                                                          </div>
                                                      </div>
                                                  </div>

                                                  <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6">
                                                      <div className="flex items-center">
                                                          <div className="flex-shrink-0">
                                                              <svg className="h-8 w-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                              </svg>
                                                          </div>
                                                          <div className="ml-5 w-0 flex-1">
                                                              <dl>
                                                                  <dt className="text-sm font-medium text-gray-500 truncate">Pending Products</dt>
                                                                  <dd className="text-lg font-medium text-gray-900">{stats.pending_products}</dd>
                                                              </dl>
                                                          </div>
                                                      </div>
                                                  </div>

                                                  <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6">
                                                      <div className="flex items-center">
                                                          <div className="flex-shrink-0">
                                                              <svg className="h-8 w-8 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                                                              </svg>
                                                          </div>
                                                          <div className="ml-5 w-0 flex-1">
                                                              <dl>
                                                                  <dt className="text-sm font-medium text-gray-500 truncate">Active Users</dt>
                                                                  <dd className="text-lg font-medium text-gray-900">{stats.active_users}</dd>
                                                              </dl>
                                                          </div>
                                                      </div>
                                                  </div>
                                              </div>

                                              {/* Quick Actions */}
                                              <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg mb-8">
                                                  <div className="p-6">
                                                      <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
                                                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                                          <Link
                                                              href={route('admin.users')}
                                                              className="bg-blue-50 hover:bg-blue-100 p-4 rounded-lg text-center transition-colors"
                                                          >
                                                              <svg className="h-8 w-8 text-blue-600 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                                                              </svg>
                                                              <span className="text-sm font-medium text-blue-600">Manage Users</span>
                                                          </Link>

                                                          <Link
                                                              href={route('admin.products')}
                                                              className="bg-green-50 hover:bg-green-100 p-4 rounded-lg text-center transition-colors"
                                                          >
                                                              <svg className="h-8 w-8 text-green-600 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                                                              </svg>
                                                              <span className="text-sm font-medium text-green-600">Manage Products</span>
                                                          </Link>

                                                          <Link
                                                              href={route('admin.users.create')}
                                                              className="bg-purple-50 hover:bg-purple-100 p-4 rounded-lg text-center transition-colors"
                                                          >
                                                              <svg className="h-8 w-8 text-purple-600 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                                                              </svg>
                                                              <span className="text-sm font-medium text-purple-600">Add User</span>
                                                          </Link>

                                                          <Link
                                                              href={route('products.index')}
                                                              className="bg-orange-50 hover:bg-orange-100 p-4 rounded-lg text-center transition-colors"
                                                          >
                                                              <svg className="h-8 w-8 text-orange-600 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                              </svg>
                                                              <span className="text-sm font-medium text-orange-600">View Site</span>
                                                          </Link>
                                                      </div>
                                                  </div>
                                              </div>

                                              {/* Recent Activity */}
                                              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                                  {/* Recent Users */}
                                                  <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                                                      <div className="p-6">
                                                          <div className="flex items-center justify-between mb-4">
                                                              <h3 className="text-lg font-medium text-gray-900">Recent Users</h3>
                                                              <Link
                                                                  href={route('admin.users')}
                                                                  className="text-sm text-indigo-600 hover:text-indigo-500"
                                                              >
                                                                  View all
                                                              </Link>
                                                          </div>
                                                          <div className="space-y-3">
                                                              {recentUsers.map((user) => (
                                                                  <div key={user.id} className="flex items-center justify-between">
                                                                      <div className="flex items-center">
                                                                          <div className="flex-shrink-0 w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                                                                              <span className="text-sm font-medium text-gray-700">
                                                                                  {user.name.charAt(0)}
                                                                              </span>
                                                                          </div>
                                                                          <div className="ml-3">
                                                                              <p className="text-sm font-medium text-gray-900">{user.name}</p>
                                                                              <p className="text-sm text-gray-500">{user.email}</p>
                                                                          </div>
                                                                      </div>
                                                                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                                                          user.roles[0]?.slug === 'admin' ? 'bg-red-100 text-red-800' :
                                                                          user.roles[0]?.slug === 'seller' ? 'bg-blue-100 text-blue-800' :
                                                                          'bg-gray-100 text-gray-800'
                                                                      }`}>
                                                                          {user.roles[0]?.name || 'User'}
                                                                      </span>
                                                                  </div>
                                                              ))}
                                                          </div>
                                                      </div>
                                                  </div>

                                                  {/* Recent Products */}
                                                  <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                                                      <div className="p-6">
                                                          <div className="flex items-center justify-between mb-4">
                                                              <h3 className="text-lg font-medium text-gray-900">Recent Products</h3>
                                                              <Link
                                                                  href={route('admin.products')}
                                                                  className="text-sm text-indigo-600 hover:text-indigo-500"
                                                              >
                                                                  View all
                                                              </Link>
                                                          </div>
                                                          <div className="space-y-3">
                                                              {recentProducts.map((product) => (
                                                                  <div key={product.id} className="flex items-center justify-between">
                                                                      <div className="flex items-center">
                                                                          <div className="flex-shrink-0 w-8 h-8 bg-gray-200 rounded-lg flex items-center justify-center">
                                                                              {product.image ? (
                                                                                  <img
                                                                                      src={`/storage/${product.image}`}
                                                                                      alt={product.title}
                                                                                      className="w-full h-full object-cover rounded-lg"
                                                                                  />
                                                                              ) : (
                                                                                  <span className="text-sm font-medium text-gray-700">📦</span>
                                                                              )}
                                                                          </div>
                                                                          <div className="ml-3">
                                                                              <p className="text-sm font-medium text-gray-900 truncate">{product.title}</p>
                                                                              <p className="text-sm text-gray-500">{product.seller?.name}</p>
                                                                          </div>
                                                                      </div>
                                                                      <div className="text-right">
                                                                          <p className="text-sm font-medium text-gray-900">${product.price}</p>
                                                                          <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                                                              product.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                                                          }`}>
                                                                              {product.is_active ? 'Active' : 'Inactive'}
                                                                          </span>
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
