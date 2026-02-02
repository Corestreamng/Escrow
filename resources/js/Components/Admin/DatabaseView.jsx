import React from 'react';
import { Link } from '@inertiajs/react';

export default function DatabaseView({ sellers }) {
    return (
        <div className="overflow-x-auto">
            <table className="min-w-full bg-white border border-gray-200">
                <thead>
                    <tr className="bg-gray-50">
                        <th className="px-4 py-2 border">s/n</th>
                        <th className="px-4 py-2 border">Seller name</th>
                        <th className="px-4 py-2 border">Seller email</th>
                        <th className="px-4 py-2 border">Seller description</th>
                        <th className="px-4 py-2 border">Product id</th>
                        <th className="px-4 py-2 border">Product name</th>
                        <th className="px-4 py-2 border">category</th>
                        <th className="px-4 py-2 border">Sub category</th>
                        <th className="px-4 py-2 border">Product description</th>
                        <th className="px-4 py-2 border">Price</th>
                        <th className="px-4 py-2 border">WhatsApp number</th>
                        <th className="px-4 py-2 border">LOCATION</th>
                        <th className="px-4 py-2 border">Status</th>
                        <th className="px-4 py-2 border">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {sellers.map((seller, index) => (
                        <tr key={seller.id} className="hover:bg-gray-50">
                            <td className="px-4 py-2 border">{index + 1}</td>
                            <td className="px-4 py-2 border">{seller.user?.name || 'N/A'}</td>
                            <td className="px-4 py-2 border">{seller.user?.email || 'N/A'}</td>
                            <td className="px-4 py-2 border">{seller.business_description || 'N/A'}</td>
                            <td className="px-4 py-2 border">
                                {seller.products?.length > 0 ?
                                    seller.products.map(product => product.id).join(', ') :
                                    'No products'}
                            </td>
                            <td className="px-4 py-2 border">
                                {seller.products?.length > 0 ?
                                    seller.products.map(product => product.name).join(', ') :
                                    'No products'}
                            </td>
                            <td className="px-4 py-2 border">
                                {seller.category?.name || 'N/A'}
                            </td>
                            <td className="px-4 py-2 border">{seller.subcategory || 'N/A'}</td>
                            <td className="px-4 py-2 border">
                                {seller.products?.length > 0 ?
                                    seller.products.map(product => product.description?.substring(0, 30) + '...').join(', ') :
                                    'No products'}
                            </td>
                            <td className="px-4 py-2 border">
                                {seller.products?.length > 0 ?
                                    seller.products.map(product => `₦${product.price}`).join(', ') :
                                    'N/A'}
                            </td>
                            <td className="px-4 py-2 border">{seller.whatsapp_number || 'N/A'}</td>
                            <td className="px-4 py-2 border">{`${seller.city || ''}, ${seller.state || ''}`}</td>
                            <td className="px-4 py-2 border">
                                <span className={`px-2 py-1 rounded-full text-xs ${seller.is_approved ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                    {seller.is_approved ? 'Approved' : 'Pending'}
                                </span>
                            </td>
                            <td className="px-4 py-2 border">
                                <div className="flex space-x-2">
                                    <Link
                                        href={route('admin.sellers.show', seller.id)}
                                        className="text-blue-600 hover:text-blue-800"
                                    >
                                        View
                                    </Link>
                                    <Link
                                        href={route('admin.sellers.toggle-approval', { user: seller.id })}
                                        method="patch"
                                        as="button"
                                        className={`${seller.is_approved ? 'text-red-600 hover:text-red-800' : 'text-green-600 hover:text-green-800'}`}
                                    >
                                        {seller.is_approved ? 'Revoke' : 'Approve'}
                                    </Link>
                                </div>
                            </td>
                        </tr>
                    ))}
                    {sellers.length === 0 && (
                        <tr>
                            <td colSpan="14" className="px-4 py-8 text-center text-gray-500 border">
                                No sellers found
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}