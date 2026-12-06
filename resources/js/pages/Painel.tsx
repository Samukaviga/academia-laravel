import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import AppLayout from '@/Layouts/AppLayout';

export default function Painel() {
    return (
        <>
            <Head title="Painel" />
            <div className="mx-auto max-w-3xl">
                <PageHeader
                    title="Painel"
                    description="O layout está no ar. As telas de aluno e professor continuam nas rotas atuais e entram nas próximas fases."
                />
            </div>
        </>
    );
}

Painel.layout = (page: ReactNode) => <AppLayout>{page}</AppLayout>;
