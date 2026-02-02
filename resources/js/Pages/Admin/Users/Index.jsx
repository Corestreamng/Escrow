import { Head, Link, useForm, router } from '@inertiajs/react';
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout.jsx";
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectItem, SelectContent, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Table, TableHead, TableRow, TableCell, TableBody, TableHeader } from '@/components/ui/table';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";

import {
    MoreHorizontal, UserPlus, Search, Filter, Edit, Trash2, Eye,
    Shield, ShieldCheck, ShieldAlert, Clock, CheckCircle, XCircle,
    Mail, Calendar, Users, RefreshCw,X
} from 'lucide-react';

export default function UsersIndex({ users, roles, filters }) {
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [userToDelete, setUserToDelete] = useState(null);


    // This function will trigger the dialog
    const handleDeleteClick = (user) => {
        setUserToDelete(user);
        setShowDeleteModal(true);
    };

    // This function will handle the actual deletion
    const confirmDelete = () => {
        if (userToDelete) {
            router.delete(route('admin.users.destroy', userToDelete.id), {
                preserveScroll: true,
                onSuccess: () => {
                    setShowDeleteModal(false);
                    setUserToDelete(null);
                    toast.success('User deleted successfully');
                },
                onError: () => {
                    // Keep dialog open if there's an error
                    toast.error(errors.error || 'Failed to delete user');
                }
            });
        }
    };

    // This function closes the modal without taking any action
    const cancelDelete = () => {
        setShowDeleteModal(false);
        setUserToDelete(null);
    };

    const { data, setData, get } = useForm({
        search: filters.search || '',
        role: filters.role || '',
        status: filters.status ?? '',
    });

    const handleFilter = (e) => {
        e.preventDefault();
        get(route('admin.users'), { preserveState: true });
    };

    const clearFilters = () => {
        setData({
            search: '',
            role: '',
            status: ''
        });
        get(route('admin.users'), {
            data: { search: '', role: '', status: '' },
            preserveState: true
        });
    };

    const getInitials = (name) => {
        return name
            .split(' ')
            .map(part => part[0])
            .join('')
            .toUpperCase()
            .substring(0, 2);
    };

    const getRoleIcon = (role) => {
        if (!role) return <Shield className="h-3 w-3" />;
        switch (role.slug) {
            case 'admin':
                return <ShieldAlert className="h-3 w-3" />;
            case 'seller':
                return <ShieldCheck className="h-3 w-3" />;
            default:
                return <Shield className="h-3 w-3" />;
        }
    };

    const getRoleBadgeVariant = (role) => {
        if (!role) return 'secondary';
        switch (role.slug) {
            case 'admin':
                return 'destructive';
            case 'seller':
                return 'default';
            default:
                return 'secondary';
        }
    };

    const getStatusIcon = (isActive) => {
        return isActive
            ? <CheckCircle className="h-3 w-3 text-green-500" />
            : <XCircle className="h-3 w-3 text-red-500" />;
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    return (
        <AuthenticatedLayout>
            <Head title="Manage Users" />

                       {/* Custom Delete Modal */}
            {showDeleteModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-lg shadow-lg max-w-md w-full animate-in fade-in zoom-in duration-300">
                        {/* Modal Header */}
                        <div className="p-6 border-b">
                            <div className="flex items-center justify-between">
                                <h2 className="text-lg font-semibold text-red-600 flex items-center gap-2">
                                    <Trash2 className="h-5 w-5" />
                                    Delete User
                                </h2>
                                <button 
                                    onClick={cancelDelete}
                                    className="text-gray-500 hover:text-gray-700 transition"
                                >
                                    <X className="h-5 w-5" />
                                </button>
                            </div>
                        </div>
                        
                        {/* Modal Body */}
                        <div className="p-6">
                            <p className="text-gray-700">
                                Are you sure you want to delete <span className="font-bold">{userToDelete?.name}</span>? 
                                This action cannot be undone and will permanently remove the user and all associated data.
                            </p>
                        </div>
                        
                        {/* Modal Footer */}
                        <div className="p-6 border-t bg-gray-50 rounded-b-lg flex justify-end gap-3">
                            <Button
                                variant="outline"
                                onClick={cancelDelete}
                            >
                                Cancel
                            </Button>
                            <Button
                                variant="destructive"
                                onClick={confirmDelete}
                                className="bg-red-600 hover:bg-red-700"
                            >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete User
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            <div className="space-y-6">
                {/* Page Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-center space-x-3">
                        <div className="p-2 bg-blue-100 rounded-lg">
                            <Users className="h-6 w-6 text-blue-600" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">Users Management</h1>
                            <p className="text-sm text-gray-500">
                                {users.total} total users • {users.data.filter(u => u.is_active).length} active
                            </p>
                        </div>
                    </div>
                    <Link href={route('admin.users.create')}>
                        <Button className="flex items-center space-x-2">
                            <UserPlus className="h-4 w-4" />
                            <span>Add User</span>
                        </Button>
                    </Link>
                </div>

                {/* Filters Card */}
                <Card>
                    <CardContent className="p-6">
                        <form onSubmit={handleFilter} className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                    <Filter className="h-4 w-4 text-gray-500" />
                                    <span className="text-sm font-medium text-gray-700">Filters</span>
                                </div>
                                {(data.search || data.role || data.status) && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        onClick={clearFilters}
                                        className="text-xs"
                                    >
                                        <RefreshCw className="h-3 w-3 mr-1" />
                                        Clear
                                    </Button>
                                )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="search" className="text-sm font-medium flex items-center">
                                        <Search className="h-3 w-3 mr-1" />
                                        Search
                                    </Label>
                                    <div className="relative">
                                        <Search
                                            Select className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                        <Input
                                            id="search"
                                            value={data.search}
                                            onChange={e => setData('search', e.target.value)}
                                            placeholder="Name or email..."
                                            className="pl-9"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="role" className="text-sm font-medium flex items-center">
                                        <Shield className="h-3 w-3 mr-1" />
                                        Role
                                    </Label>
                                    <Select
                                        value={data.role}
                                        onValueChange={val => setData('role', val)}
                                    >
                                        <SelectTrigger id="role" className="w-full">
                                            <SelectValue placeholder="All roles" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="default">All roles</SelectItem>
                                            {roles.map(role => (
                                                <SelectItem key={role.slug} value={role.slug}>
                                                    <div className="flex items-center space-x-2">
                                                        {getRoleIcon(role)}
                                                        <span>{role.name}</span>
                                                    </div>
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="status" className="text-sm font-medium flex items-center">
                                        <CheckCircle className="h-3 w-3 mr-1" />
                                        Status
                                    </Label>
                                    <Select
                                        value={data.status}
                                        onValueChange={val => setData('status', val)}
                                    >
                                        <SelectTrigger id="status" className="w-full">
                                            <SelectValue placeholder="All statuses" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="default">All statuses</SelectItem>
                                            <SelectItem value="1">
                                                <div className="flex items-center space-x-2">
                                                    <CheckCircle className="h-3 w-3 text-green-500" />
                                                    <span>Active</span>
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="0">
                                                <div className="flex items-center space-x-2">
                                                    <XCircle className="h-3 w-3 text-red-500" />
                                                    <span>Inactive</span>
                                                </div>
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="flex items-end">
                                    <Button type="submit" className="w-full">
                                        <Filter className="h-4 w-4 mr-2" />
                                        Apply Filters
                                    </Button>
                                </div>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                {/* Users Table */}
                <Card>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow className="bg-gray-50/50">
                                        <TableHead className="font-semibold">
                                            <div className="flex items-center space-x-2">
                                                <Users className="h-4 w-4" />
                                                <span>User</span>
                                            </div>
                                        </TableHead>
                                        <TableHead className="font-semibold">
                                            <div className="flex items-center space-x-2">
                                                <Mail className="h-4 w-4" />
                                                <span>Email</span>
                                            </div>
                                        </TableHead>
                                        <TableHead className="font-semibold">
                                            <div className="flex items-center space-x-2">
                                                <Shield className="h-4 w-4" />
                                                <span>Role</span>
                                            </div>
                                        </TableHead>
                                        <TableHead className="font-semibold">
                                            <div className="flex items-center space-x-2">
                                                <CheckCircle className="h-4 w-4" />
                                                <span>Status</span>
                                            </div>
                                        </TableHead>
                                        <TableHead className="font-semibold">
                                            <div className="flex items-center space-x-2">
                                                <Calendar className="h-4 w-4" />
                                                <span>Joined</span>
                                            </div>
                                        </TableHead>
                                        <TableHead className="font-semibold">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {users.data.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={6} className="text-center py-12">
                                                <div className="flex flex-col items-center space-y-3">
                                                    <Users className="h-12 w-12 text-gray-300" />
                                                    <div>
                                                        <p className="text-sm text-gray-500">No users found</p>
                                                        <p className="text-xs text-gray-400">Try adjusting your search
                                                            criteria</p>
                                                    </div>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        users.data.map(user => (
                                            <TableRow key={user.id} className="hover:bg-gray-50/50">
                                                <TableCell>
                                                    <div className="flex items-center space-x-3">
                                                        <Avatar className="h-10 w-10">
                                                            <AvatarFallback
                                                                className="bg-gradient-to-br from-blue-500 to-purple-600 text-white font-medium">
                                                                {getInitials(user.name)}
                                                            </AvatarFallback>
                                                        </Avatar>
                                                        <div>
                                                            <div className="font-medium text-gray-900">{user.name}</div>
                                                            <div className="text-xs text-gray-500">ID: {user.id}</div>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center space-x-2">
                                                        <Mail className="h-3 w-3 text-gray-400" />
                                                        <span className="text-sm">{user.email}</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant={getRoleBadgeVariant(user.roles?.[0])}
                                                        className="flex items-center space-x-1 w-fit">
                                                        {getRoleIcon(user.roles?.[0])}
                                                        <span>{user.roles?.[0]?.name || 'No Role'}</span>
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center space-x-2">
                                                        {getStatusIcon(user.is_active)}
                                                        <span className={`text-sm font-medium ${user.is_active ? 'text-green-700' : 'text-red-700'
                                                            }`}>
                                                            {user.is_active ? 'Active' : 'Inactive'}
                                                        </span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center space-x-2">
                                                        <Clock className="h-3 w-3 text-gray-400" />
                                                        <span className="text-sm text-gray-600">
                                                            {formatDate(user.created_at)}
                                                        </span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                                                <MoreHorizontal className="h-4 w-4" />
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end" className="w-48">

                                                            <DropdownMenuItem asChild>
                                                                <Link href={route('admin.users.edit', user.id)}
                                                                    className="flex items-center">
                                                                    <Edit className="h-4 w-4 mr-2" />
                                                                    Edit User
                                                                </Link>
                                                            </DropdownMenuItem>
                                                                <DropdownMenuItem
                                                                className="text-red-600 flex items-center"
                                                                onClick={() => handleDeleteClick(user)}
                                                            >
                                                                <Trash2 className="h-4 w-4 mr-2"/>
                                                                Delete User
                                                            </DropdownMenuItem>
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}
