import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { niveis } from '@/constants/agrupamentos';
import { Button } from '@/components/ui/button';
import AppLayout from '@/Layouts/AppLayout';

type Props = {
    tipo: string;
};

export default function Agrupamentos({ tipo }: Props) {
    return (
        <>
            <Head title={`Agrupamentos ${tipo}`} />
            <div className="mx-auto max-w-3xl space-y-6">
                <PageHeader title={`Agrupamentos — ${tipo}`} description="Treinos prontos deste tipo." />
                <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card shadow-sm">
                    {niveis.map((nivel) => (
                        <li key={nivel.value} className="flex items-center justify-between gap-3 px-5 py-4">
                            <p className="font-medium text-foreground">{nivel.label}</p>
                            <Button asChild variant="outline" size="sm">
                                <Link href={`/professor/agrupamento/${tipo}/editar/${nivel.value}`}>Editar</Link>
                            </Button>
                        </li>
                    ))}
                </ul>
            </div>
        </>
    );
}

Agrupamentos.layout = (page: ReactNode) => <AppLayout>{page}</AppLayout>;
