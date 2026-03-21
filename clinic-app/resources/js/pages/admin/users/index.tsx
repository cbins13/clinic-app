import { Head, router, useForm } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem, Role, User } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Administration', href: '/admin/users' },
    { title: 'User Management', href: '/admin/users' },
];

type UserWithRoles = User & { roles: { id: number; name: string }[] };

type Props = {
    users: UserWithRoles[];
    roles: Role[];
};

export default function UsersIndex({ users, roles }: Props) {
    const [createOpen, setCreateOpen] = useState(false);
    const [editUser, setEditUser] = useState<UserWithRoles | null>(null);
    const [deleteUser, setDeleteUser] = useState<UserWithRoles | null>(null);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="User Management" />
            <div className="flex flex-col gap-6 p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">User Management</h1>
                        <p className="text-muted-foreground text-sm">Manage system users and their role assignments.</p>
                    </div>
                    <Button onClick={() => setCreateOpen(true)}>
                        <Plus data-icon="inline-start" />
                        Create User
                    </Button>
                </div>

                <div className="rounded-lg border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Username</TableHead>
                                <TableHead>Email</TableHead>
                                <TableHead>Role</TableHead>
                                <TableHead className="w-24">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {users.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-muted-foreground text-center">
                                        No users found.
                                    </TableCell>
                                </TableRow>
                            )}
                            {users.map((user) => (
                                <TableRow key={user.id}>
                                    <TableCell className="font-medium">{user.name}</TableCell>
                                    <TableCell>{user.username}</TableCell>
                                    <TableCell>{user.email ?? '—'}</TableCell>
                                    <TableCell>
                                        {user.roles.map((r) => (
                                            <Badge key={r.id} variant="secondary">
                                                {r.name}
                                            </Badge>
                                        ))}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-1">
                                            <Button variant="ghost" size="icon" onClick={() => setEditUser(user)}>
                                                <Pencil />
                                            </Button>
                                            <Button variant="ghost" size="icon" onClick={() => setDeleteUser(user)}>
                                                <Trash2 />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </div>

            <CreateUserDialog open={createOpen} onOpenChange={setCreateOpen} roles={roles} />
            {editUser && <EditUserDialog user={editUser} roles={roles} open onOpenChange={(open) => !open && setEditUser(null)} />}
            {deleteUser && <DeleteUserDialog user={deleteUser} open onOpenChange={(open) => !open && setDeleteUser(null)} />}
        </AppLayout>
    );
}

function CreateUserDialog({ open, onOpenChange, roles }: { open: boolean; onOpenChange: (open: boolean) => void; roles: Role[] }) {
    const form = useForm({
        name: '',
        username: '',
        email: '',
        password: '',
        password_confirmation: '',
        role: '',
    });

    function submit(e: FormEvent) {
        e.preventDefault();
        form.post('/admin/users', {
            onSuccess: () => {
                form.reset();
                onOpenChange(false);
            },
        });
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Create User</DialogTitle>
                    <DialogDescription>Add a new user to the system.</DialogDescription>
                </DialogHeader>
                <form onSubmit={submit} className="flex flex-col gap-4">
                    <div className="flex flex-col gap-2">
                        <Label htmlFor="create-name">Name</Label>
                        <Input id="create-name" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} />
                        {form.errors.name && <p className="text-destructive text-sm">{form.errors.name}</p>}
                    </div>
                    <div className="flex flex-col gap-2">
                        <Label htmlFor="create-username">Username</Label>
                        <Input id="create-username" value={form.data.username} onChange={(e) => form.setData('username', e.target.value)} />
                        {form.errors.username && <p className="text-destructive text-sm">{form.errors.username}</p>}
                    </div>
                    <div className="flex flex-col gap-2">
                        <Label htmlFor="create-email">Email <span className="text-muted-foreground">(optional)</span></Label>
                        <Input id="create-email" type="email" value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} />
                        {form.errors.email && <p className="text-destructive text-sm">{form.errors.email}</p>}
                    </div>
                    <div className="flex flex-col gap-2">
                        <Label htmlFor="create-password">Password</Label>
                        <Input id="create-password" type="password" value={form.data.password} onChange={(e) => form.setData('password', e.target.value)} />
                        {form.errors.password && <p className="text-destructive text-sm">{form.errors.password}</p>}
                    </div>
                    <div className="flex flex-col gap-2">
                        <Label htmlFor="create-password-confirm">Confirm Password</Label>
                        <Input id="create-password-confirm" type="password" value={form.data.password_confirmation} onChange={(e) => form.setData('password_confirmation', e.target.value)} />
                    </div>
                    <div className="flex flex-col gap-2">
                        <Label>Role</Label>
                        <Select value={form.data.role} onValueChange={(value) => form.setData('role', value)}>
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select a role" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    {roles.map((role) => (
                                        <SelectItem key={role.id} value={role.name}>
                                            {role.name}
                                        </SelectItem>
                                    ))}
                                </SelectGroup>
                            </SelectContent>
                        </Select>
                        {form.errors.role && <p className="text-destructive text-sm">{form.errors.role}</p>}
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={form.processing}>
                            Create
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

function EditUserDialog({ user, roles, open, onOpenChange }: { user: UserWithRoles; roles: Role[]; open: boolean; onOpenChange: (open: boolean) => void }) {
    const form = useForm({
        name: user.name,
        username: user.username,
        email: user.email ?? '',
        password: '',
        password_confirmation: '',
        role: user.roles[0]?.name ?? '',
    });

    function submit(e: FormEvent) {
        e.preventDefault();
        form.put(`/admin/users/${user.id}`, {
            onSuccess: () => onOpenChange(false),
        });
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Edit User</DialogTitle>
                    <DialogDescription>Update user details. Leave password blank to keep it unchanged.</DialogDescription>
                </DialogHeader>
                <form onSubmit={submit} className="flex flex-col gap-4">
                    <div className="flex flex-col gap-2">
                        <Label htmlFor="edit-name">Name</Label>
                        <Input id="edit-name" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} />
                        {form.errors.name && <p className="text-destructive text-sm">{form.errors.name}</p>}
                    </div>
                    <div className="flex flex-col gap-2">
                        <Label htmlFor="edit-username">Username</Label>
                        <Input id="edit-username" value={form.data.username} onChange={(e) => form.setData('username', e.target.value)} />
                        {form.errors.username && <p className="text-destructive text-sm">{form.errors.username}</p>}
                    </div>
                    <div className="flex flex-col gap-2">
                        <Label htmlFor="edit-email">Email <span className="text-muted-foreground">(optional)</span></Label>
                        <Input id="edit-email" type="email" value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} />
                        {form.errors.email && <p className="text-destructive text-sm">{form.errors.email}</p>}
                    </div>
                    <div className="flex flex-col gap-2">
                        <Label htmlFor="edit-password">Password <span className="text-muted-foreground">(leave blank to keep)</span></Label>
                        <Input id="edit-password" type="password" value={form.data.password} onChange={(e) => form.setData('password', e.target.value)} />
                        {form.errors.password && <p className="text-destructive text-sm">{form.errors.password}</p>}
                    </div>
                    <div className="flex flex-col gap-2">
                        <Label htmlFor="edit-password-confirm">Confirm Password</Label>
                        <Input id="edit-password-confirm" type="password" value={form.data.password_confirmation} onChange={(e) => form.setData('password_confirmation', e.target.value)} />
                    </div>
                    <div className="flex flex-col gap-2">
                        <Label>Role</Label>
                        <Select value={form.data.role} onValueChange={(value) => form.setData('role', value)}>
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select a role" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    {roles.map((role) => (
                                        <SelectItem key={role.id} value={role.name}>
                                            {role.name}
                                        </SelectItem>
                                    ))}
                                </SelectGroup>
                            </SelectContent>
                        </Select>
                        {form.errors.role && <p className="text-destructive text-sm">{form.errors.role}</p>}
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={form.processing}>
                            Save Changes
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

function DeleteUserDialog({ user, open, onOpenChange }: { user: UserWithRoles; open: boolean; onOpenChange: (open: boolean) => void }) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Delete User</DialogTitle>
                    <DialogDescription>
                        Are you sure you want to delete <strong>{user.name}</strong>? This action cannot be undone.
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        Cancel
                    </Button>
                    <Button
                        variant="destructive"
                        onClick={() => {
                            router.delete(`/admin/users/${user.id}`, {
                                onSuccess: () => onOpenChange(false),
                            });
                        }}
                    >
                        Delete
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
