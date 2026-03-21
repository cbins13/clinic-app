import { Head, router, useForm } from '@inertiajs/react';
import { ChevronDown, ChevronRight, Pencil, Plus, Shield, Trash2 } from 'lucide-react';
import { type FormEvent, useCallback, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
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
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem, Module, ModuleCategory, ModulePermission, Role } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Administration', href: '/admin/roles' },
    { title: 'Role Management', href: '/admin/roles' },
];

type Props = {
    roles: Role[];
    modules: Module[];
    moduleCategories: ModuleCategory[];
};

const ACTIONS: (keyof ModulePermission)[] = ['can_create', 'can_read', 'can_update', 'can_delete'];
const ACTION_LABELS: Record<keyof ModulePermission, string> = {
    can_create: 'Create',
    can_read: 'Read',
    can_update: 'Update',
    can_delete: 'Delete',
};

export default function RolesIndex({ roles, modules, moduleCategories }: Props) {
    const [createOpen, setCreateOpen] = useState(false);
    const [editRole, setEditRole] = useState<Role | null>(null);
    const [deleteRole, setDeleteRole] = useState<Role | null>(null);
    const [permRole, setPermRole] = useState<Role | null>(null);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Role Management" />
            <div className="flex flex-col gap-6 p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">Role Management</h1>
                        <p className="text-muted-foreground text-sm">Manage roles and their module permissions.</p>
                    </div>
                    <Button onClick={() => setCreateOpen(true)}>
                        <Plus data-icon="inline-start" />
                        Create Role
                    </Button>
                </div>

                <div className="rounded-lg border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Role</TableHead>
                                <TableHead>Modules Assigned</TableHead>
                                <TableHead className="w-36">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {roles.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={3} className="text-muted-foreground text-center">
                                        No roles found.
                                    </TableCell>
                                </TableRow>
                            )}
                            {roles.map((role) => (
                                <TableRow key={role.id}>
                                    <TableCell className="font-medium">{role.name}</TableCell>
                                    <TableCell>
                                        <Badge variant="secondary">{role.modules?.length ?? 0} modules</Badge>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-1">
                                            <Button variant="ghost" size="icon" onClick={() => setPermRole(role)} title="Manage Permissions">
                                                <Shield />
                                            </Button>
                                            <Button variant="ghost" size="icon" onClick={() => setEditRole(role)} title="Edit">
                                                <Pencil />
                                            </Button>
                                            <Button variant="ghost" size="icon" onClick={() => setDeleteRole(role)} title="Delete">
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

            <CreateRoleDialog open={createOpen} onOpenChange={setCreateOpen} />
            {editRole && <EditRoleDialog role={editRole} open onOpenChange={(open) => !open && setEditRole(null)} />}
            {deleteRole && <DeleteRoleDialog role={deleteRole} open onOpenChange={(open) => !open && setDeleteRole(null)} />}
            {permRole && (
                <PermissionMatrixDialog
                    role={permRole}
                    moduleCategories={moduleCategories}
                    open
                    onOpenChange={(open) => !open && setPermRole(null)}
                />
            )}
        </AppLayout>
    );
}

function CreateRoleDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
    const form = useForm({ name: '' });

    function submit(e: FormEvent) {
        e.preventDefault();
        form.post('/admin/roles', {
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
                    <DialogTitle>Create Role</DialogTitle>
                    <DialogDescription>Add a new role to the system.</DialogDescription>
                </DialogHeader>
                <form onSubmit={submit} className="flex flex-col gap-4">
                    <div className="flex flex-col gap-2">
                        <Label htmlFor="create-role-name">Role Name</Label>
                        <Input id="create-role-name" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} />
                        {form.errors.name && <p className="text-destructive text-sm">{form.errors.name}</p>}
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                        <Button type="submit" disabled={form.processing}>Create</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

function EditRoleDialog({ role, open, onOpenChange }: { role: Role; open: boolean; onOpenChange: (open: boolean) => void }) {
    const form = useForm({ name: role.name });

    function submit(e: FormEvent) {
        e.preventDefault();
        form.put(`/admin/roles/${role.id}`, {
            onSuccess: () => onOpenChange(false),
        });
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Edit Role</DialogTitle>
                    <DialogDescription>Update the role name.</DialogDescription>
                </DialogHeader>
                <form onSubmit={submit} className="flex flex-col gap-4">
                    <div className="flex flex-col gap-2">
                        <Label htmlFor="edit-role-name">Role Name</Label>
                        <Input id="edit-role-name" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} />
                        {form.errors.name && <p className="text-destructive text-sm">{form.errors.name}</p>}
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                        <Button type="submit" disabled={form.processing}>Save Changes</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

function DeleteRoleDialog({ role, open, onOpenChange }: { role: Role; open: boolean; onOpenChange: (open: boolean) => void }) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Delete Role</DialogTitle>
                    <DialogDescription>
                        Are you sure you want to delete <strong>{role.name}</strong>? Users with this role will lose their permissions.
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button
                        variant="destructive"
                        onClick={() => {
                            router.delete(`/admin/roles/${role.id}`, {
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

type PermMap = Record<number, ModulePermission>;

function buildInitialPermissions(role: Role): PermMap {
    const map: PermMap = {};
    for (const mod of role.modules ?? []) {
        if (mod.pivot) {
            map[mod.id] = { ...mod.pivot };
        }
    }
    return map;
}

function PermissionMatrixDialog({
    role,
    moduleCategories,
    open,
    onOpenChange,
}: {
    role: Role;
    moduleCategories: ModuleCategory[];
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const [perms, setPerms] = useState<PermMap>(() => buildInitialPermissions(role));
    const [saving, setSaving] = useState(false);
    const [expandedCategories, setExpandedCategories] = useState<Record<number, boolean>>(() => {
        const initial: Record<number, boolean> = {};
        for (const cat of moduleCategories) {
            initial[cat.id] = true;
        }
        return initial;
    });

    const toggleCategory = useCallback((catId: number) => {
        setExpandedCategories((prev) => ({ ...prev, [catId]: !prev[catId] }));
    }, []);

    function togglePerm(moduleId: number, action: keyof ModulePermission) {
        setPerms((prev) => {
            const current = prev[moduleId] ?? { can_create: false, can_read: false, can_update: false, can_delete: false };
            return { ...prev, [moduleId]: { ...current, [action]: !current[action] } };
        });
    }

    function save() {
        const modulesPayload = Object.entries(perms).map(([moduleId, perm]) => ({
            module_id: Number(moduleId),
            ...perm,
        }));

        setSaving(true);
        router.put(
            `/admin/roles/${role.id}/modules`,
            { modules: modulesPayload },
            {
                onSuccess: () => onOpenChange(false),
                onFinish: () => setSaving(false),
            },
        );
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Module Permissions — {role.name}</DialogTitle>
                    <DialogDescription>Configure which modules this role can access and what operations are allowed.</DialogDescription>
                </DialogHeader>
                <div className="max-h-[60vh] overflow-y-auto">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Module</TableHead>
                                {ACTIONS.map((action) => (
                                    <TableHead key={action} className="text-center">
                                        {ACTION_LABELS[action]}
                                    </TableHead>
                                ))}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {moduleCategories.map((category) => {
                                const isExpanded = expandedCategories[category.id] ?? true;
                                return (
                                    <CategoryRows
                                        key={category.id}
                                        category={category}
                                        isExpanded={isExpanded}
                                        onToggle={() => toggleCategory(category.id)}
                                        perms={perms}
                                        onTogglePerm={togglePerm}
                                    />
                                );
                            })}
                        </TableBody>
                    </Table>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={save} disabled={saving}>Save Permissions</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function CategoryRows({
    category,
    isExpanded,
    onToggle,
    perms,
    onTogglePerm,
}: {
    category: ModuleCategory;
    isExpanded: boolean;
    onToggle: () => void;
    perms: PermMap;
    onTogglePerm: (moduleId: number, action: keyof ModulePermission) => void;
}) {
    return (
        <>
            <TableRow className="bg-muted/50 hover:bg-muted/50">
                <TableCell colSpan={5}>
                    <button type="button" onClick={onToggle} className="flex items-center gap-2 font-semibold">
                        {isExpanded ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
                        {category.name}
                    </button>
                </TableCell>
            </TableRow>
            {isExpanded &&
                (category.modules ?? []).map((mod) => {
                    const perm = perms[mod.id] ?? { can_create: false, can_read: false, can_update: false, can_delete: false };
                    return (
                        <TableRow key={mod.id}>
                            <TableCell className="pl-10">{mod.name}</TableCell>
                            {ACTIONS.map((action) => (
                                <TableCell key={action} className="text-center">
                                    <Checkbox
                                        checked={perm[action]}
                                        onCheckedChange={() => onTogglePerm(mod.id, action)}
                                    />
                                </TableCell>
                            ))}
                        </TableRow>
                    );
                })}
        </>
    );
}
