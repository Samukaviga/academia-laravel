import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import AppLayout from '@/Layouts/AppLayout';

export default function Painel() {
    return (
        <>
            <Head title="Painel" />
            <div className="mx-auto max-w-3xl">
                <h1 className="text-2xl font-semibold tracking-tight text-foreground">Painel</h1>
                <p className="mt-2 text-sm text-muted-foreground">
                    O layout está no ar. As telas de aluno e professor continuam nas rotas atuais e entram nas próximas fases.
                </p>
            </div>
        </>
    );
}

Painel.layout = (page: ReactNode) => <AppLayout>{page}</AppLayout>;
