import type { ReactNode } from 'react';

export default function GuestLayout({ children }: { children: ReactNode }) {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-10">
            <img src="/logo/logo-academia.png" alt="Academia" className="mb-6 h-16 w-auto object-contain" />
            <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-md">{children}</div>
        </div>
    );
}
