import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import AppLayout from '@/Layouts/AppLayout';
import type { SharedProps } from '@/types';

type TreinoItem = {
    id: number;
    rotulo: string;
    nome: string | null;
    serie: string | null;
    concluido: boolean;
};

type Props = {
    tipo: string;
    treinos: TreinoItem[];
};

export default function Treino({ tipo, treinos }: Props) {
    const { auth } = usePage<SharedProps>().props;
    const [pendente, setPendente] = useState<number | null>(null);

    const alternar = (id: number) => {
        setPendente(id);
        router.patch(
            `/alunos/treino/${id}/concluido`,
            {},
            {
                preserveScroll: true,
                onFinish: () => setPendente(null),
            },
        );
    };

    return (
        <>
            <Head title={`Treino ${tipo}`} />
            <div className="mx-auto max-w-3xl space-y-4">
                <div className="flex items-end justify-between gap-3">
                    <div>
                        <Link href="/alunos" className="text-sm text-muted-foreground underline-offset-4 hover:underline">
                            Início
                        </Link>
                        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">Treino {tipo}</h1>
                    </div>
                    <Button asChild>
                        <Link href={`/alunos/${auth.user?.id}/concluir/${tipo}`}>Concluir</Link>
                    </Button>
                </div>

                {treinos.length === 0 ? (
                    <p className="rounded-xl border border-border bg-card px-6 py-10 text-sm text-muted-foreground">
                        Nenhum exercício neste treino.
                    </p>
                ) : (
                    <ul className="space-y-3">
                        {treinos.map((treino) => (
                            <li
                                key={treino.id}
                                className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card p-4 shadow-sm"
                            >
                                <Link href={`/alunos/gif/${treino.id}`} className="min-w-0">
                                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{treino.rotulo}</p>
                                    <p className="truncate text-lg font-semibold text-foreground">{treino.nome || 'Exercício'}</p>
                                    {treino.serie ? <p className="mt-1 text-sm text-muted-foreground">{treino.serie}</p> : null}
                                </Link>
                                <label className="flex shrink-0 items-center gap-2 text-sm text-foreground">
                                    <input
                                        type="checkbox"
                                        checked={treino.concluido}
                                        disabled={pendente === treino.id}
                                        onChange={() => alternar(treino.id)}
                                        className="h-4 w-4 rounded border-input text-primary focus:ring-ring"
                                    />
                                    Feito
                                </label>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </>
    );
}

Treino.layout = (page: ReactNode) => <AppLayout>{page}</AppLayout>;
