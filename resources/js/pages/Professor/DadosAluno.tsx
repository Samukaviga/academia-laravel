import { Head, Link, router } from '@inertiajs/react';
import { Calendar, Dumbbell, Heart, Pencil, Pill, User } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import AppLayout from '@/Layouts/AppLayout';

type Aluno = {
    id: number;
    name: string;
    data_nascimento: string;
    data_inicio: string;
    data_troca: string;
    saude_medicamento: string | null;
    objetivo: string | null;
    treino_adicional: boolean;
};

type TreinoConcluidoItem = {
    id: number;
    tipo: string;
    data: string;
    hora: string;
};

type Props = {
    aluno: Aluno;
    treinosConcluidos: TreinoConcluidoItem[];
};

const tiposBase = ['A', 'B', 'C'] as const;

export default function DadosAluno({ aluno, treinosConcluidos }: Props) {
    const tipos = aluno.treino_adicional ? [...tiposBase, 'D' as const] : [...tiposBase];

    const liberarTreinoD = () => {
        router.delete(`/professor/${aluno.id}/aluno/treinoAdicional`, { preserveScroll: true });
    };

    return (
        <>
            <Head title={aluno.name} />
            <div className="mx-auto max-w-5xl space-y-6">
                <div>
                    <Link href="/professor" className="text-sm text-muted-foreground underline-offset-4 hover:underline">
                        Alunos
                    </Link>
                    <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">{aluno.name}</h1>
                    <p className="mt-1 text-sm text-muted-foreground">Treinos e dados deste aluno.</p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                    {tipos.map((tipo) => (
                        <Link
                            key={tipo}
                            href={`/professor/${aluno.id}/aluno/treino/${tipo}`}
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

                <Button type="button" variant="outline" onClick={liberarTreinoD} disabled={aluno.treino_adicional}>
                    {aluno.treino_adicional ? 'Treino D liberado' : 'Liberar treino D'}
                </Button>

                <section className="rounded-xl border border-border bg-card p-6 shadow-sm">
                    <div className="flex items-center justify-between gap-3">
                        <h2 className="text-lg font-semibold text-foreground">Dados do aluno</h2>
                        <Button asChild variant="outline" size="sm">
                            <Link href={`/professor/${aluno.id}/aluno/editar`}>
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
                        <Dado icon={Pill} rotulo="Saúde / medicamento" valor={aluno.saude_medicamento || '—'} />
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
                                    <span className="rounded-full bg-primary/15 px-3 py-1 text-xs font-medium text-secondary">Concluído</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>
        </>
    );
}

function Dado({ icon: Icon, rotulo, valor }: { icon: typeof User; rotulo: string; valor: string }) {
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

DadosAluno.layout = (page: ReactNode) => <AppLayout>{page}</AppLayout>;
