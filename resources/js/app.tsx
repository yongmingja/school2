import '../css/app.css'
// NOTE: Do NOT import './bootstrap' if it loads axios with Vue headers
// or if it was part of a Vue scaffold. Axios is optional for Inertia React.

import React from 'react'
import { createRoot } from 'react-dom/client'
import { createInertiaApp } from '@inertiajs/react'
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers'

const appName = import.meta.env.VITE_APP_NAME || 'Harmony Music School'

createInertiaApp({
    title: (title) => `${title} — ${appName}`,
    resolve: (name) =>
        resolvePageComponent(
            `./pages/${name}.tsx`,
            import.meta.glob('./pages/**/*.tsx'),
        ),
    setup({ el, App, props }) {
        const root = createRoot(el)
        root.render(
            <React.StrictMode>
                <App {...props} />
            </React.StrictMode>
        )
    },
    progress: {
        color: '#D97706',
    },
})
