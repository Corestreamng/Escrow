import { Head, useForm, Link } from '@inertiajs/react';
        import { Card, CardHeader, CardContent } from '@/components/ui/card';
        import { Button } from '@/components/ui/button';
        import { Input } from '@/components/ui/input';
        import { Label } from '@/components/ui/label';
        import { Select, SelectItem, SelectContent, SelectTrigger, SelectValue } from '@/components/ui/select';
        import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
        import { Separator } from '@/components/ui/separator';
        import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout.jsx";

        export default function EditUser({ user, roles }) {
            const { data, setData, patch, processing, errors } = useForm({
                name: user.name,
                email: user.email,
                password: '',
                role: user.roles[0]?.slug || '',
                is_active: user.is_active,
            });

            const handleSubmit = (e) => {
                e.preventDefault();
                patch(route('admin.users.update', user.id));
            };

            return (
                <AuthenticatedLayout header="Edit User">
                    <Head title="Edit User" />
                    <div className="max-w-4xl mx-auto py-8">
                        <Card className="shadow-lg">
                           <CardHeader className="bg-emerald-50 border-b border-emerald-200">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-2xl font-bold text-emerald-800">Edit User</h2>
                                    <Link href={route('admin.users')}>
                                        <Button variant="outline" size="sm" className="border-emerald-300 text-emerald-700 hover:bg-emerald-50">
                                            Back to Users
                                        </Button>
                                    </Link>
                                </div>
                            </CardHeader>
                            <CardContent className="p-6">
                                <form onSubmit={handleSubmit} className="space-y-6">
                                    {Object.keys(errors).length > 0 && (
                                        <Alert variant="destructive">
                                            <AlertTitle>Error</AlertTitle>
                                            <AlertDescription>
                                                <ul className="list-disc pl-5">
                                                    {Object.values(errors).map((err, i) => <li key={i}>{err}</li>)}
                                                </ul>
                                            </AlertDescription>
                                        </Alert>
                                    )}

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <Label htmlFor="name" className="text-sm font-medium">Full Name</Label>
                                            <Input
                                                id="name"
                                                value={data.name}
                                                onChange={e => setData('name', e.target.value)}
                                                className="w-full"
                                                required
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="email" className="text-sm font-medium">Email Address</Label>
                                            <Input
                                                id="email"
                                                type="email"
                                                value={data.email}
                                                onChange={e => setData('email', e.target.value)}
                                                className="w-full"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="password" className="text-sm font-medium">
                                            Password <span className="text-xs text-muted-foreground">(leave blank to keep current)</span>
                                        </Label>
                                        <Input
                                            id="password"
                                            type="password"
                                            value={data.password}
                                            onChange={e => setData('password', e.target.value)}
                                            placeholder="Enter new password to change"
                                            className="w-full"
                                        />
                                    </div>

                                    <Separator className="my-4" />

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <Label htmlFor="role" className="text-sm font-medium">User Role</Label>
                                            <Select
                                                value={data.role}
                                                onValueChange={val => setData('role', val)}
                                                required
                                            >
                                                <SelectTrigger id="role" className="w-full">
                                                    <SelectValue placeholder="Select role" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {roles.map(role => (
                                                        <SelectItem key={role.name} value={role.name}>
                                                            {role.name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="is_active" className="text-sm font-medium">Account Status</Label>
                                            <Select
                                                value={data.is_active ? '1' : '0'}
                                                onValueChange={val => setData('is_active', val === '1')}
                                            >
                                                <SelectTrigger id="is_active" className="w-full">
                                                    <SelectValue placeholder="Select status" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="1">Active</SelectItem>
                                                    <SelectItem value="0">Inactive</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>

                                    <div className="flex justify-end gap-3 pt-4">
                                        <Link href={route('admin.users')}>
                                            <Button type="button" variant="outline" className="bg-red-500 text-white border-red-600 hover:bg-red-800 hover:text-white">Cancel</Button>
                                        </Link>
                                        <Button type="submit" disabled={processing} className="bg-emerald-500 text-white border-emerald-600 hover:bg-emerald-800">
                                            {processing ? 'Updating...' : 'Update User'}
                                        </Button>
                                    </div>
                                </form>
                            </CardContent>
                        </Card>
                    </div>
                </AuthenticatedLayout>
            );
        }
