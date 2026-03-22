<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class QueueSetting extends Model
{
    protected $fillable = ['key', 'value'];

    public static function getValue(string $key, string $default = ''): string
    {
        return static::where('key', $key)->value('value') ?? $default;
    }

    public static function setValue(string $key, string $value): void
    {
        static::updateOrCreate(['key' => $key], ['value' => $value]);
    }

    public static function isPaused(): bool
    {
        return static::getValue('is_paused', 'false') === 'true';
    }

    public static function setPaused(bool $paused): void
    {
        static::setValue('is_paused', $paused ? 'true' : 'false');
    }
}
