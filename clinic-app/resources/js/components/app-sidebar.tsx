import { Link, usePage } from '@inertiajs/react';
import { LayoutGrid, ListOrdered, Shield, Users } from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import type { NavItem } from '@/types';

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: dashboard(),
        icon: LayoutGrid,
    },
];

const clinicOpsNavItems: NavItem[] = [
    {
        title: 'Queue Control',
        href: '/clinic/queue-control',
        icon: ListOrdered,
    },
];

const adminNavItems: NavItem[] = [
    {
        title: 'User Management',
        href: '/admin/users',
        icon: Users,
    },
    {
        title: 'Role Management',
        href: '/admin/roles',
        icon: Shield,
    },
];

const footerNavItems: NavItem[] = [
];

const CLINIC_OPS_ROLES = ['Administrator', 'Clerk', 'Doctor (Intern)', 'Doctor (Resident)', 'Nurse'];

export function AppSidebar() {
    const { auth } = usePage().props;
    const isAdmin = auth.roles?.includes('Administrator') ?? false;
    const hasClinicOps = auth.roles?.some((r: string) => CLINIC_OPS_ROLES.includes(r)) ?? false;

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
                {hasClinicOps && <NavMain items={clinicOpsNavItems} label="Clinic Operations" />}
                {isAdmin && <NavMain items={adminNavItems} label="Administration" />}
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
