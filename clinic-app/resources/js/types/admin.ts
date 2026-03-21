export type ModulePermission = {
    can_create: boolean;
    can_read: boolean;
    can_update: boolean;
    can_delete: boolean;
};

export type Module = {
    id: number;
    module_category_id: number;
    name: string;
    slug: string;
    description?: string | null;
    pivot?: ModulePermission;
};

export type ModuleCategory = {
    id: number;
    name: string;
    description?: string | null;
    modules?: Module[];
};

export type Role = {
    id: number;
    name: string;
    guard_name: string;
    modules?: Module[];
};
