import { createInertiaApp, type ResolvedComponent } from '@inertiajs/react';

const appName = import.meta.env.VITE_APP_NAME || 'Academia';

createInertiaApp({
    title: (title) => (title ? `${title} — ${appName}` : appName),
    resolve: (name) => {
        const pages = import.meta.glob('./pages/**/*.tsx') as Record<
            string,
            () => Promise<{ default: ResolvedComponent }>
        >;
        const page = pages[`./pages/${name}.tsx`];

        if (!page) {
            throw new Error(`Página não encontrada: ${name}`);
        }

        return page().then((module) => module.default);
    },
    progress: {
        color: '#7cb342',
    },
});
