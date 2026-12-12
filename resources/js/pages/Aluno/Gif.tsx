import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import AppLayout from '@/Layouts/AppLayout';

type Props = {
    treino: {
        nome: string;
        obs: string | null;
        repeticao?: string | null;
        imagem: string | null;
        serie?: string | null;
    };
    editarHref?: string | null;
    voltarHref?: string | null;
    voltarLabel?: string | null;
};

export default function Gif({ treino, editarHref, voltarHref, voltarLabel }: Props) {
    const serie = treino.serie ? `Série: ${treino.serie}` : `Série: ${treino.nome}`;

    return (
        <>
            <Head title={treino.nome} />
            <div className="mx-auto max-w-3xl">
                <PageHeader
                    backHref={voltarHref || '/alunos'}
                    backLabel={voltarLabel || 'Início'}
                    title={treino.nome}
                />

                <div className="mt-6 overflow-hidden rounded-xl border border-border bg-card shadow-sm">
                    {treino.imagem ? (
                        <img src={treino.imagem} alt={treino.nome} className="max-h-[28rem] w-full object-contain bg-muted" />
                    ) : (
                        <p className="px-6 py-16 text-center text-sm text-muted-foreground">Sem imagem deste exercício.</p>
                    )}
                    <div className="space-y-2 px-6 py-5">
                        <p className="text-lg font-semibold text-foreground">{serie}</p>
                        {treino.repeticao ? <p className="text-sm text-muted-foreground">Repetição: {treino.repeticao}</p> : null}
                        <p className="text-sm text-muted-foreground">OBS: {treino.obs || '—'}</p>
                        {editarHref ? (
                            <div className="flex justify-end pt-2">
                                <Button asChild variant="outline" size="sm">
                                    <Link href={editarHref}>Editar</Link>
                                </Button>
                            </div>
                        ) : null}
                    </div>
                </div>
            </div>
        </>
    );
}

Gif.layout = (page: ReactNode) => <AppLayout>{page}</AppLayout>;
