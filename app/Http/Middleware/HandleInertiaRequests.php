<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? [
                    'id' => (int) $user->id,
                    'name' => (string) $user->name,
                    'email' => (string) $user->email,
                    'avatar_url' => (string) $user->avatar_url,
                    // Cast to plain PHP array of strings — never a Collection
                    'roles' => $user->getRoleNames()->values()->toArray(),
                ] : null,
            ],
            'flash' => [
                // Explicitly cast to string|null — never an object
                'success' => fn () => $request->session()->get('success')
                    ? (string) $request->session()->get('success')
                    : null,
                'error' => fn () => $request->session()->get('error')
                    ? (string) $request->session()->get('error')
                    : null,
            ],
            'unread_notifications_count' => fn () => $user
                ? (int) $user->unreadNotifications()->count()
                : 0,
        ];
    }
}
