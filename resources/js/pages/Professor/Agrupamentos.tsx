import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { niveis, tiposTreinoPronto } from '@/constants/agrupamentos';
import AppLayout from '@/Layouts/AppLayout';

type Quantidade = {
    tipo: string;
    nivel: string;
    total: number;
};

type Props = {
    quantidades: Quantidade[];
};

function totalDe(quantidades: Quantidade[], tipo: string, nivel?: string): number {
    return quantidades
        .filter((item) => item.tipo === tipo && (nivel === undefined || item.nivel === nivel))
        .reduce((soma, item) => soma + item.total, 0);
}

function rotuloQuantidade(total: number): string {
    return total === 1 ? '1 exercício' : `${total} exercícios`;
}

export default function Agrupamentos({ quantidades }: Props) {
    return (
        <>
            <Head title="Agrupamentos" />
            <div className="space-y-6">
                <PageHeader
                    title="Agrupamentos"
                    description="Modelos prontos dos treinos A, B, C e D. Cada nível guarda os exercícios aplicados no aluno."
                    titleClassName="font-bold"
                />

                <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-4">
                    {tiposTreinoPronto.map((tipo) => (
                        <section key={tipo.value} className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
                            <header className="flex items-center gap-3 border-b border-border bg-muted/50 px-4 py-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                                    {tipo.value}
                                </div>
                                <div className="min-w-0">
                                    <h2 className="font-semibold text-foreground">{tipo.label}</h2>
                                    <p className="text-xs text-muted-foreground">{rotuloQuantidade(totalDe(quantidades, tipo.value))}</p>
                                </div>
                            </header>
                            <ul className="divide-y divide-border">
                                {niveis.map((nivel) => {
                                    const total = totalDe(quantidades, tipo.value, nivel.value);

                                    return (
                                        <li key={nivel.value} className="flex items-center justify-between gap-3 px-4 py-3">
                                            <div className="min-w-0">
                                                <p className="font-medium text-foreground">{nivel.label}</p>
                                                <p className="text-xs text-muted-foreground">{rotuloQuantidade(total)}</p>
                                            </div>
                                            <Button asChild variant="outline" size="sm">
                                                <Link href={`/professor/agrupamento/${tipo.value}/editar/${nivel.value}`}>Editar</Link>
                                            </Button>
                                        </li>
                                    );
                                })}
                            </ul>
                        </section>
                    ))}
                </div>
            </div>
        </>
    );
}

Agrupamentos.layout = (page: ReactNode) => <AppLayout>{page}</AppLayout>;
