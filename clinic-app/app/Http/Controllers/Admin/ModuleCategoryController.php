<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ModuleCategory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ModuleCategoryController extends Controller
{
    public function index(): JsonResponse
    {
        $categories = ModuleCategory::with('modules')->get();

        return response()->json($categories);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:255'],
        ]);

        $category = ModuleCategory::create($validated);

        return response()->json($category, 201);
    }

    public function show(ModuleCategory $moduleCategory): JsonResponse
    {
        return response()->json($moduleCategory->load('modules'));
    }

    public function update(Request $request, ModuleCategory $moduleCategory): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:255'],
        ]);

        $moduleCategory->update($validated);

        return response()->json($moduleCategory);
    }

    public function destroy(ModuleCategory $moduleCategory): JsonResponse
    {
        $moduleCategory->delete();

        return response()->json(['message' => 'Module category deleted.']);
    }
}
