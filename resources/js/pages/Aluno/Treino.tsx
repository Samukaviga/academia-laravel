import { Head, Link, usePage } from '@inertiajs/react';
import { Check, ImageIcon } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import AppLayout from '@/Layouts/AppLayout';
import { cn } from '@/lib/utils';
import type { SharedProps } from '@/types';

type TreinoItem = {
    id: number;
    rotulo: string;
    nome: string | null;
    serie: string | null;
    repeticao: string | null;
    concluido: boolean;
};

type Props = {
    tipo: string;
    treinos: TreinoItem[];
};

function rotuloQuantidade(total: number): string {
    return total === 1 ? '1 exercício' : `${total} exercícios`;
}

function tokenCsrf(): string {
    const match = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/);

    return match ? decodeURIComponent(match[1]) : '';
}

export default function Treino({ tipo, treinos }: Props) {
    const { auth } = usePage<SharedProps>().props;
    const [itens, setItens] = useState(treinos);
    const [pendente, setPendente] = useState<number | null>(null);
    const feitos = itens.filter((treino) => treino.concluido).length;
    const progresso = itens.length === 0 ? 0 : Math.round((feitos / itens.length) * 100);

    useEffect(() => {
        setItens(treinos);
    }, [treinos]);

    const alternar = (id: number) => {
        const anterior = itens.find((treino) => treino.id === id);
        if (!anterior || pendente === id) {
            return;
        }

        setPendente(id);
        setItens((atual) => atual.map((treino) => (treino.id === id ? { ...treino, concluido: !treino.concluido } : treino)));

        fetch(`/alunos/treino/${id}/concluido`, {
            method: 'PATCH',
            credentials: 'same-origin',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
                'X-XSRF-TOKEN': tokenCsrf(),
            },
            body: '{}',
        })
            .then((resposta) => {
                if (!resposta.ok) {
                    throw new Error('Não foi possível marcar o exercício.');
                }
            })
            .catch(() => {
                setItens((atual) => atual.map((treino) => (treino.id === id ? { ...treino, concluido: anterior.concluido } : treino)));
            })
            .finally(() => setPendente(null));
    };

    return (
        <>
            <Head title={`Treino ${tipo}`} />
            <div className="mx-auto max-w-3xl space-y-6 pb-28 sm:pb-0">
                <PageHeader
                    backHref="/alunos"
                    backLabel="Início"
                    title={`Treino ${tipo}`}
                    description="Marque cada exercício conforme for fazendo e clique no botão 'Ver' quando precisar ver o movimento."
                    titleClassName="text-xl font-bold sm:text-2xl"
                    actions={
                        <Button asChild className="hidden h-11 sm:inline-flex">
                            <Link href={`/alunos/${auth.user?.id}/concluir/${tipo}`}>Concluir treino</Link>
                        </Button>
                    }
                />

                <section className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
                    <header className="flex items-center gap-3 border-b border-border bg-muted/50 px-4 py-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-base font-semibold text-primary-foreground">
                            {tipo}
                        </div>
                        <div className="min-w-0 flex-1">
                            <h2 className="font-semibold text-foreground">Exercícios</h2>
                            <p className="text-xs text-muted-foreground">
                                {itens.length === 0 ? 'Nenhum exercício' : `${feitos} de ${rotuloQuantidade(itens.length)} feitos`}
                            </p>
                        </div>
                        <p className="text-sm font-semibold tabular-nums text-foreground">{progresso}%</p>
                    </header>
                    <div className="h-1.5 bg-muted" aria-hidden>
                        <div className="h-full bg-primary transition-[width]" style={{ width: `${progresso}%` }} />
                    </div>

                    {itens.length === 0 ? (
                        <p className="px-4 py-10 text-center text-sm text-muted-foreground">Nenhum exercício neste treino.</p>
                    ) : (
                        <ul className="divide-y divide-border">
                            {itens.map((treino) => (
                                <li
                                    key={treino.id}
                                    className={cn(
                                        'flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between',
                                        treino.concluido && 'bg-success/5',
                                    )}
                                >
                                    <div className="flex min-w-0 items-start gap-3">
                                        <span className="flex h-10 min-w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 px-2 text-xs font-semibold text-primary">
                                            {treino.rotulo}
                                        </span>
                                        <Link href={`/alunos/gif/${treino.id}`} className="min-w-0 flex-1 py-0.5">
                                            <p className="break-words text-base font-semibold text-foreground">{treino.nome || 'Exercício'}</p>
                                            <div className="mt-1.5 flex flex-wrap gap-1.5">
                                                {treino.serie ? (
                                                    <span className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                                                        {treino.serie}
                                                    </span>
                                                ) : null}
                                                {treino.repeticao ? (
                                                    <span className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                                                        Repetição: {treino.repeticao}
                                                    </span>
                                                ) : null}
                                            </div>
                                        </Link>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0">
                                        <Button asChild variant="outline" className="h-11 w-full sm:w-auto">
                                            <Link href={`/alunos/gif/${treino.id}`}>
                                                <ImageIcon className="h-4 w-4" />
                                                Ver
                                            </Link>
                                        </Button>
                                        <Button
                                            type="button"
                                            variant={treino.concluido ? 'default' : 'outline'}
                                            className={cn('h-11 w-full sm:w-auto', treino.concluido && 'bg-success text-success-foreground hover:bg-success/90')}
                                            aria-pressed={treino.concluido}
                                            disabled={pendente === treino.id}
                                            onClick={() => alternar(treino.id)}
                                        >
                                            <Check className="h-4 w-4" />
                                            {treino.concluido ? 'Feito' : 'Marcar'}
                                        </Button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>

            <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur sm:hidden">
                <Button asChild className="h-12 w-full text-base">
                    <Link href={`/alunos/${auth.user?.id}/concluir/${tipo}`}>
                        Concluir treino
                        {itens.length > 0 ? ` · ${feitos}/${itens.length}` : ''}
                    </Link>
                </Button>
            </div>
        </>
    );
}

Treino.layout = (page: ReactNode) => <AppLayout>{page}</AppLayout>;
