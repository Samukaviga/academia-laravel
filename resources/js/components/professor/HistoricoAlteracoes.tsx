import { History } from 'lucide-react';

export type AlteracaoTreino = {
    id: number;
    acao: 'incluiu' | 'removeu' | 'alterou' | 'ordenou' | 'aplicou' | 'datas';
    tipo: string | null;
    descricao: string;
    professor: string | null;
    data: string;
    hora: string;
};

const rotulos: Record<AlteracaoTreino['acao'], string> = {
    incluiu: 'Incluiu',
    removeu: 'Removeu',
    alterou: 'Alterou',
    ordenou: 'Ordenou',
    aplicou: 'Aplicou treino pronto',
    datas: 'Datas',
};

const tons: Record<AlteracaoTreino['acao'], string> = {
    incluiu: 'border-success/20 bg-success/10 text-success',
    removeu: 'border-destructive/20 bg-destructive/10 text-destructive',
    alterou: 'border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-400',
    ordenou: 'border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-400',
    aplicou: 'border-primary/20 bg-primary/10 text-primary',
    datas: 'border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-400',
};

function titulo(item: AlteracaoTreino): string {
    if (item.acao === 'datas') {
        return 'Alterou as datas';
    }

    const rotulo = rotulos[item.acao] ?? item.acao;

    return item.tipo ? `${rotulo} no treino ${item.tipo}` : rotulo;
}

export function HistoricoAlteracoes({ itens }: { itens: AlteracaoTreino[] }) {
    return (
        <section className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
            <div className="flex items-center gap-3 border-b border-border px-4 py-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <History className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                    <h2 className="text-sm font-medium text-foreground">Histórico de alterações</h2>
                    <p className="text-xs text-muted-foreground">O que mudou nos treinos e nas datas deste aluno.</p>
                </div>
            </div>
            {itens.length === 0 ? (
                <p className="px-4 py-8 text-center text-sm text-muted-foreground">Nenhuma alteração ainda.</p>
            ) : (
                <ul className="max-h-96 divide-y divide-border overflow-auto">
                    {itens.map((item) => (
                        <li key={item.id} className="flex items-start justify-between gap-3 px-4 py-3">
                            <div className="min-w-0">
                                <p className="font-medium text-foreground">{titulo(item)}</p>
                                <p className="text-sm text-foreground">{item.descricao}</p>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {item.data} · {item.hora}
                                    {item.professor ? ` · ${item.professor}` : ''}
                                </p>
                            </div>
                            <span
                                className={`inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-xs font-medium ${tons[item.acao] ?? 'border-border text-muted-foreground'}`}
                            >
                                {rotulos[item.acao] ?? item.acao}
                            </span>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}
