import { Link } from '@inertiajs/react';
import { Calendar, Dumbbell, Heart, Pencil, Pill, User, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';

export type AlunoFicha = {
    id: number;
    name: string;
    data_nascimento: string;
    data_inicio: string;
    data_troca: string;
    saude_medicamento: string | null;
    objetivo: string | null;
    treino_adicional: boolean;
};

export type TreinoConcluido = {
    id: number;
    tipo: string;
    data: string;
    hora: string;
};

type Props = {
    aluno: AlunoFicha;
    treinosConcluidos: TreinoConcluido[];
    hrefTreino: (tipo: string) => string;
    hrefEditar: string;
    saudeVazio: string;
    acao?: ReactNode;
};

const tiposBase = ['A', 'B', 'C'] as const;

export function FichaAluno({ aluno, treinosConcluidos, hrefTreino, hrefEditar, saudeVazio, acao }: Props) {
    const tipos = aluno.treino_adicional ? [...tiposBase, 'D' as const] : [...tiposBase];

    return (
        <div className="space-y-6">
            <div className="grid gap-3 sm:grid-cols-2">
                {tipos.map((tipo) => (
                    <Link
                        key={tipo}
                        href={hrefTreino(tipo)}
                        className="flex items-center justify-between rounded-xl border border-border bg-card p-5 shadow-sm transition-colors hover:border-primary/40"
                    >
                        <div>
                            <p className="text-sm text-muted-foreground">Treino</p>
                            <p className="text-3xl font-semibold text-foreground">{tipo}</p>
                        </div>
                        <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/15 text-primary">
                            <Dumbbell className="h-6 w-6" />
                        </span>
                    </Link>
                ))}
            </div>

            {acao}

            <section className="rounded-xl border border-border bg-card p-6 shadow-sm">
                <div className="flex items-center justify-between gap-3">
                    <h2 className="text-lg font-semibold text-foreground">Dados do aluno</h2>
                    <Button asChild variant="outline" size="sm">
                        <Link href={hrefEditar}>
                            <Pencil className="h-4 w-4" />
                            Editar
                        </Link>
                    </Button>
                </div>
                <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                    <Dado icon={User} rotulo="Nome" valor={aluno.name} />
                    <Dado icon={User} rotulo="Professor" valor="Taua" />
                    <Dado icon={Calendar} rotulo="Data de nascimento" valor={aluno.data_nascimento} />
                    <Dado icon={Calendar} rotulo="Data de início" valor={aluno.data_inicio} />
                    <Dado icon={Calendar} rotulo="Data de troca" valor={aluno.data_troca} />
                    <Dado icon={Pill} rotulo="Saúde / medicamento" valor={aluno.saude_medicamento || saudeVazio} />
                    <Dado icon={Heart} rotulo="Objetivo" valor={aluno.objetivo || '—'} />
                </dl>
            </section>

            <section className="rounded-xl border border-border bg-card shadow-sm">
                <h2 className="border-b border-border px-6 py-4 text-lg font-semibold text-foreground">Treinos concluídos</h2>
                {treinosConcluidos.length === 0 ? (
                    <p className="px-6 py-8 text-sm text-muted-foreground">Nenhum treino concluído ainda.</p>
                ) : (
                    <ul className="max-h-80 divide-y divide-border overflow-auto">
                        {treinosConcluidos.map((item) => (
                            <li key={item.id} className="flex items-center justify-between gap-4 px-6 py-4">
                                <div>
                                    <p className="font-medium text-foreground">Treino {item.tipo}</p>
                                    <p className="text-sm text-muted-foreground">
                                        {item.data} · {item.hora}
                                    </p>
                                </div>
                                <span className="rounded-full bg-primary/15 px-3 py-1 text-xs font-medium text-secondary">
                                    Concluído
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </div>
    );
}

function Dado({ icon: Icon, rotulo, valor }: { icon: LucideIcon; rotulo: string; valor: string }) {
    return (
        <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                <Icon className="h-4 w-4" />
            </span>
            <div>
                <dt className="text-xs uppercase tracking-wide text-muted-foreground">{rotulo}</dt>
                <dd className="text-sm font-medium text-foreground">{valor}</dd>
            </div>
        </div>
    );
}
