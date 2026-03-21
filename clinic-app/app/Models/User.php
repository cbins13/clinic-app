<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Fortify\TwoFactorAuthenticatable;
use Spatie\Permission\Traits\HasRoles;

#[Fillable(['name', 'username', 'email', 'password'])]
#[Hidden(['password', 'two_factor_secret', 'two_factor_recovery_codes', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, HasRoles, Notifiable, TwoFactorAuthenticatable;

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'two_factor_confirmed_at' => 'datetime',
        ];
    }

    /**
     * Check if the user's role has a specific permission on a module.
     *
     * @param  string  $moduleSlug  The module slug (e.g. 'dashboard')
     * @param  string  $action      The action to check: 'create', 'read', 'update', or 'delete'
     */
    public function hasModulePermission(string $moduleSlug, string $action): bool
    {
        $column = "can_{$action}";

        if (! in_array($column, ['can_create', 'can_read', 'can_update', 'can_delete'])) {
            return false;
        }

        return RoleModule::query()
            ->whereIn('role_id', $this->roles()->pluck('id'))
            ->whereHas('module', fn ($q) => $q->where('slug', $moduleSlug))
            ->where($column, true)
            ->exists();
    }
}
