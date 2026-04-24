<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Level;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LevelController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Settings/Instruments', [
            'levels' => Level::withCount('students')->orderBy('order')->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'name' => ['required', 'string', 'max:255', 'unique:levels,name'],
            'order' => ['nullable', 'integer'],
            'color' => ['nullable', 'string', 'max:20'],
        ]);

        Level::create($request->only('name', 'order', 'color'));

        return back()->with('success', 'Level added.');
    }

    public function update(Request $request, Level $level): RedirectResponse
    {
        $request->validate([
            'name' => ['required', 'string', 'max:255', "unique:levels,name,{$level->id}"],
            'order' => ['nullable', 'integer'],
            'color' => ['nullable', 'string', 'max:20'],
        ]);

        $level->update($request->only('name', 'order', 'color'));

        return back()->with('success', 'Level updated.');
    }

    public function destroy(Level $level): RedirectResponse
    {
        $level->delete();

        return back()->with('success', 'Level removed.');
    }
}
