<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Instrument;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class InstrumentController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Settings/Instruments', [
            'instruments' => Instrument::withCount('students')->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'name' => ['required', 'string', 'max:255', 'unique:instruments,name'],
            'icon' => ['nullable', 'string', 'max:10'],
            'description' => ['nullable', 'string'],
        ]);

        Instrument::create($request->only('name', 'icon', 'description'));

        return back()->with('success', 'Instrument added.');
    }

    public function update(Request $request, Instrument $instrument): RedirectResponse
    {
        $request->validate([
            'name' => ['required', 'string', 'max:255', "unique:instruments,name,{$instrument->id}"],
            'icon' => ['nullable', 'string', 'max:10'],
            'description' => ['nullable', 'string'],
            'is_active' => ['boolean'],
        ]);

        $instrument->update($request->only('name', 'icon', 'description', 'is_active'));

        return back()->with('success', 'Instrument updated.');
    }

    public function destroy(Instrument $instrument): RedirectResponse
    {
        $instrument->delete();

        return back()->with('success', 'Instrument removed.');
    }
}
