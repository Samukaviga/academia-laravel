import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, Check, ImageOff, Pencil } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { CronometroDescanso } from '@/components/aluno/CronometroDescanso';
import { PageHeader } from '@/components/layout/PageHeader';
import { EditarDadosTreinoDialog } from '@/components/professor/EditarDadosTreinoDialog';
import { Button } from '@/components/ui/button';
import AppLayout from '@/Layouts/AppLayout';
import { cn } from '@/lib/utils';

type Props = {
    treino: {
        id?: number;
        nome: string;
        obs: string | null;
        repeticao?: string | null;
        imagem: string | null;
        serie?: string | null;
        concluido?: boolean;
    };
    editarHref?: string | null;
    voltarHref?: string | null;
    voltarLabel?: string | null;
};

function tokenCsrf(): string {
    const match = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/);

    return match ? decodeURIComponent(match[1]) : '';
}

export default function Gif({ treino, editarHref, voltarHref, voltarLabel }: Props) {
    const destino = voltarHref || '/alunos';
    const rotuloVoltar = voltarLabel || 'Início';
    const podeMarcar = typeof treino.id === 'number' && typeof treino.concluido === 'boolean';
    const erros = usePage().props.errors as Partial<Record<'serie' | 'repeticao' | 'obs', string>>;
    const [edicaoAberta, setEdicaoAberta] = useState(false);
    const [feito, setFeito] = useState(Boolean(treino.concluido));
    const [pendente, setPendente] = useState(false);
    const metricas = [
        treino.serie ? { rotulo: 'Série', valor: treino.serie } : null,
        treino.repeticao ? { rotulo: 'Repetição', valor: treino.repeticao } : null,
    ].filter((item): item is { rotulo: string; valor: string } => item !== null);

    useEffect(() => {
        setFeito(Boolean(treino.concluido));
    }, [treino.concluido]);

    useEffect(() => {
        if (editarHref && (erros.serie || erros.repeticao || erros.obs)) {
            setEdicaoAberta(true);
        }
    }, [editarHref, erros.serie, erros.repeticao, erros.obs]);

    const alternar = () => {
        if (!podeMarcar || pendente || treino.id === undefined) {
            return;
        }

        const anterior = feito;
        setPendente(true);
        setFeito(!anterior);

        fetch(`/alunos/treino/${treino.id}/concluido`, {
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
            .catch(() => setFeito(anterior))
            .finally(() => setPendente(false));
    };

    return (
        <>
            <Head title={treino.nome} />
            <div className={cn('mx-auto max-w-3xl', podeMarcar && 'pb-28 sm:pb-0')}>
                <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-2">
                        <Button asChild variant="outline" className="h-12 min-w-0 flex-1 justify-start text-base sm:h-11 sm:flex-none sm:text-sm">
                            <Link href={destino}>
                                <ArrowLeft className="h-4 w-4" />
                                <span className="truncate">{rotuloVoltar}</span>
                            </Link>
                        </Button>
                        {editarHref ? (
                            <Button type="button" variant="outline" className="h-12 shrink-0 sm:h-11" onClick={() => setEdicaoAberta(true)}>
                                <Pencil className="h-4 w-4" />
                                Editar
                            </Button>
                        ) : podeMarcar ? (
                            <BotaoFeito feito={feito} pendente={pendente} className="hidden sm:inline-flex" onClick={alternar} />
                        ) : null}
                    </div>
                    <PageHeader title={treino.nome} titleClassName="break-words text-xl font-bold leading-tight sm:text-2xl" />
                </div>

                <section className="-mx-4 mt-4 overflow-hidden border-y border-border bg-card sm:mx-0 sm:mt-6 sm:rounded-xl sm:border sm:shadow-sm">
                    {treino.imagem ? (
                        <div className="bg-muted">
                            <img
                                src={treino.imagem}
                                alt={`Movimento de ${treino.nome}`}
                                className="mx-auto max-h-[min(62dvh,32rem)] w-full object-contain sm:max-h-[36rem]"
                            />
                        </div>
                    ) : (
                        <div className="flex flex-col items-center gap-2 bg-muted px-6 py-16 text-center">
                            <ImageOff className="h-8 w-8 text-muted-foreground" aria-hidden />
                            <p className="text-sm text-muted-foreground">Sem imagem deste exercício.</p>
                        </div>
                    )}

                    {metricas.length > 0 ? (
                        <dl className={cn('grid border-t border-border', metricas.length > 1 && 'grid-cols-2 divide-x divide-border')}>
                            {metricas.map((metrica) => (
                                <div key={metrica.rotulo} className="px-4 py-4">
                                    <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{metrica.rotulo}</dt>
                                    <dd className="mt-1 break-words text-lg font-bold leading-tight text-foreground sm:text-xl">{metrica.valor}</dd>
                                </div>
                            ))}
                        </dl>
                    ) : null}

                    <div className="border-t border-border px-4 py-4">
                        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Observação</p>
                        <p className="mt-1 break-words text-base leading-relaxed text-foreground">{treino.obs || 'Nenhuma observação.'}</p>
                    </div>
                </section>

                {podeMarcar ? <CronometroDescanso /> : null}
            </div>

            {podeMarcar ? (
                <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur sm:hidden">
                    <BotaoFeito feito={feito} pendente={pendente} className="h-12 w-full text-base" onClick={alternar} />
                </div>
            ) : null}

            {editarHref && edicaoAberta ? (
                <EditarDadosTreinoDialog
                    nome={treino.nome}
                    serie={treino.serie ?? ''}
                    repeticao={treino.repeticao ?? ''}
                    obs={treino.obs ?? ''}
                    action={editarHref}
                    onFechar={() => setEdicaoAberta(false)}
                />
            ) : null}
        </>
    );
}

function BotaoFeito({
    feito,
    pendente,
    className,
    onClick,
}: {
    feito: boolean;
    pendente: boolean;
    className?: string;
    onClick: () => void;
}) {
    return (
        <Button
            type="button"
            variant={feito ? 'default' : 'outline'}
            className={cn('h-11', feito && 'bg-success text-success-foreground hover:bg-success/90', className)}
            aria-pressed={feito}
            disabled={pendente}
            onClick={onClick}
        >
            <Check className="h-4 w-4" />
            {feito ? 'Feito' : 'Marcar'}
        </Button>
    );
}

Gif.layout = (page: ReactNode) => <AppLayout>{page}</AppLayout>;
