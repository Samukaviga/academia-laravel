import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import AppLayout from '@/Layouts/AppLayout';

type Props = {
    treino: {
        nome: string;
        obs: string | null;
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
                <Link href={voltarHref || '/alunos'} className="text-sm text-muted-foreground underline-offset-4 hover:underline">
                    {voltarLabel || 'Início'}
                </Link>
                <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">{treino.nome}</h1>

                <div className="mt-6 overflow-hidden rounded-xl border border-border bg-card shadow-sm">
                    {treino.imagem ? (
                        <img src={treino.imagem} alt={treino.nome} className="max-h-[28rem] w-full object-contain bg-muted" />
                    ) : (
                        <p className="px-6 py-16 text-center text-sm text-muted-foreground">Sem imagem deste exercício.</p>
                    )}
                    <div className="space-y-2 px-6 py-5">
                        <p className="text-lg font-semibold text-foreground">{serie}</p>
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
