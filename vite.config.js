import os from 'node:os';
import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

function lanIPv4() {
    const skip = /wsl|vethernet|radmin|virtual|hyper-v|loopback|bluetooth/i;
    const addresses = [];

    for (const [name, nets] of Object.entries(os.networkInterfaces())) {
        if (skip.test(name)) {
            continue;
        }

        for (const net of nets ?? []) {
            const isV4 = net.family === 'IPv4' || net.family === 4;
            if (isV4 && !net.internal) {
                addresses.push(net.address);
            }
        }
    }

    return (
        addresses.find((ip) => ip.startsWith('192.168.') || ip.startsWith('10.')) ??
        addresses[0] ??
        'localhost'
    );
}

const devHost = lanIPv4();

export default defineConfig({
    server: {
        host: '0.0.0.0',
        hmr: {
            host: devHost,
        },
    },
    plugins: [
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.tsx'],
            refresh: true,
        }),
        react(),
    ],
    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./resources/js', import.meta.url)),
        },
    },
});
