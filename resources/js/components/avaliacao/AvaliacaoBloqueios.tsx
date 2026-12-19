import { Plus } from 'lucide-react';
import type { Bloqueio } from '@/components/avaliacao/tipos';
import { Button } from '@/components/ui/button';

type Props = {
    hidden: boolean;
    bloqueios: Bloqueio[];
    onNovo: () => void;
    onRemover: (bloqueio: Bloqueio) => void;
};

export function AvaliacaoBloqueios({ hidden, bloqueios, onNovo, onRemover }: Props) {
    return (
        <section role="tabpanel" id="painel-bloqueios" aria-labelledby="secao-bloqueios" hidden={hidden}>
            <header className="flex flex-col gap-3 border-b border-border bg-muted/50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between md:px-6">
                <div>
                    <h2 className="font-semibold text-foreground">Bloqueios</h2>
                    <p className="text-xs text-muted-foreground">Datas e horários fechados para avaliação.</p>
                </div>
                <Button type="button" onClick={onNovo}>
                    <Plus className="h-4 w-4" />
                    Novo bloqueio
                </Button>
            </header>

            <div className="space-y-3 p-4 md:p-6">
                {bloqueios.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Nenhum bloqueio a partir de hoje.</p>
                ) : (
                    <ul className="divide-y divide-border">
                        {bloqueios.map((bloqueio) => (
                            <li key={bloqueio.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <p className="font-medium text-foreground">{bloqueio.data_exibicao}</p>
                                    <p className="text-sm text-muted-foreground">
                                        {bloqueio.dia_inteiro ? 'Dia inteiro' : `${bloqueio.hora_inicio}–${bloqueio.hora_fim}`}
                                        {' · '}
                                        {bloqueio.motivo}
                                    </p>
                                </div>
                                <Button type="button" size="sm" variant="destructive" onClick={() => onRemover(bloqueio)}>
                                    Remover
                                </Button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </section>
    );
}
