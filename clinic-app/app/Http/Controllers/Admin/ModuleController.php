<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Module;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class ModuleController extends Controller
{
    public function index(): JsonResponse
    {
        $modules = Module::with('category', 'roles')->get();

        return response()->json($modules);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'module_category_id' => ['required', 'exists:module_categories,id'],
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', Rule::unique(Module::class)],
            'description' => ['nullable', 'string', 'max:255'],
        ]);

        $validated['slug'] = $validated['slug'] ?? Str::slug($validated['name']);

        $module = Module::create($validated);

        return response()->json($module->load('category'), 201);
    }

    public function show(Module $module): JsonResponse
    {
        return response()->json($module->load('category', 'roles'));
    }

    public function update(Request $request, Module $module): JsonResponse
    {
        $validated = $request->validate([
            'module_category_id' => ['sometimes', 'exists:module_categories,id'],
            'name' => ['sometimes', 'string', 'max:255'],
            'slug' => ['sometimes', 'string', 'max:255', Rule::unique(Module::class)->ignore($module->id)],
            'description' => ['nullable', 'string', 'max:255'],
        ]);

        $module->update($validated);

        return response()->json($module->load('category'));
    }

    public function destroy(Module $module): JsonResponse
    {
        $module->delete();

        return response()->json(['message' => 'Module deleted.']);
    }
}
