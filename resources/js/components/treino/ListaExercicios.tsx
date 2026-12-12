import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';

export type ExercicioTreinoItem = {
    id: number;
    rotulo: string;
    nome: string | null;
    serie: string | null;
    repeticao?: string | null;
    obs?: string | null;
};

type Props = {
    itens: ExercicioTreinoItem[];
    vazio: string;
    href?: (item: ExercicioTreinoItem) => string;
    onExcluir: (id: number) => void;
};

export function ListaExercicios({ itens, vazio, href, onExcluir }: Props) {
    if (itens.length === 0) {
        return (
            <p className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
                {vazio}
            </p>
        );
    }

    return (
        <div className="space-y-3">
            {itens.map((item) => {
                const texto = (
                    <>
                        <p className="text-xs uppercase tracking-wide text-muted-foreground">{item.rotulo}</p>
                        <p className="text-lg font-semibold text-foreground">{item.nome}</p>
                        <p className="text-sm text-muted-foreground">{item.serie}</p>
                    </>
                );
                const destino = href?.(item);

                return (
                    <div
                        key={item.id}
                        className="flex items-start justify-between gap-3 rounded-xl border border-border bg-card p-4 shadow-sm"
                    >
                        {destino ? (
                            <Link href={destino} className="min-w-0">
                                {texto}
                            </Link>
                        ) : (
                            <div>{texto}</div>
                        )}
                        <Button type="button" variant="destructive" size="sm" onClick={() => onExcluir(item.id)}>
                            Excluir
                        </Button>
                    </div>
                );
            })}
        </div>
    );
}
