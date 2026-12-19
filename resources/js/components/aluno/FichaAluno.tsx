import { Link } from '@inertiajs/react';
import { Calendar, CalendarClock, ChevronRight, CircleCheck, Dumbbell, Heart, Lock, Pencil, Pill, Tag, User, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export type AlunoFicha = {
    id: number;
    name: string;
    data_nascimento: string;
    data_inicio: string;
    data_troca: string;
    saude_medicamento: string | null;
    objetivo: string | null;
    treino_adicional: boolean;
    plano: string;
    categoria: string;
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
    mostrarEditar?: boolean;
    mostrarResumo?: boolean;
    onEditar?: () => void;
    acao?: ReactNode;
};

const tiposBase = ['A', 'B', 'C'] as const;
const coresAvatar = ['bg-emerald-500', 'bg-blue-500', 'bg-violet-500', 'bg-amber-500', 'bg-rose-500'];

function inicial(nome: string): string {
    const letra = nome.trim().charAt(0).toUpperCase();
    return letra || '?';
}

function corAvatar(nome: string): string {
    const codigo = nome.charCodeAt(0) || 0;
    return coresAvatar[codigo % coresAvatar.length];
}

export function FichaAluno({ aluno, treinosConcluidos, hrefTreino, hrefEditar, saudeVazio, mostrarEditar = true, mostrarResumo = true, onEditar, acao }: Props) {
    const tipos = aluno.treino_adicional ? [...tiposBase, 'D' as const] : [...tiposBase];

    return (
        <div className="space-y-6">
            {mostrarResumo ? (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
                    <Resumo icon={Calendar} rotulo="Início" valor={aluno.data_inicio} iconBg="bg-primary/10" iconColor="text-primary" />
                    <Resumo icon={CalendarClock} rotulo="Troca" valor={aluno.data_troca} iconBg="bg-amber-500/10" iconColor="text-amber-600 dark:text-amber-400" />
                    <Resumo
                        icon={Dumbbell}
                        rotulo="Concluídos"
                        valor={treinosConcluidos.length.toLocaleString('pt-BR')}
                        iconBg="bg-primary/10"
                        iconColor="text-primary"
                    />
                    <Resumo
                        icon={aluno.treino_adicional ? CircleCheck : Lock}
                        rotulo="Treino D"
                        valor={aluno.treino_adicional ? 'Liberado' : 'Não liberado'}
                        iconBg={aluno.treino_adicional ? 'bg-success/10' : 'bg-muted'}
                        iconColor={aluno.treino_adicional ? 'text-success' : 'text-muted-foreground'}
                        valueColor={aluno.treino_adicional ? 'text-success' : 'text-foreground'}
                    />
                </div>
            ) : null}

            <section className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-sm font-medium text-foreground">Treinos</h2>
                    {acao}
                </div>
                <div className={cn('grid grid-cols-1 gap-3 sm:grid-cols-2', tipos.length > 3 ? 'xl:grid-cols-4' : 'lg:grid-cols-3')}>
                    {tipos.map((tipo) => (
                        <Link
                            key={tipo}
                            href={hrefTreino(tipo)}
                            className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 shadow-sm transition-colors hover:border-primary/40"
                        >
                            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-xl font-bold text-primary">
                                {tipo}
                            </span>
                            <span className="min-w-0 flex-1">
                                <span className="block text-sm text-muted-foreground">Treino</span>
                                <span className="block font-medium text-foreground">Abrir treino {tipo}</span>
                            </span>
                            <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                        </Link>
                    ))}
                </div>
            </section>

            <div className="grid items-start gap-6 lg:grid-cols-2">
                <section className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
                    <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
                        <div className="flex min-w-0 items-center gap-3">
                            <div
                                className={cn(
                                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white',
                                    corAvatar(aluno.name),
                                )}
                            >
                                {inicial(aluno.name)}
                            </div>
                            <div className="min-w-0">
                                <h2 className="text-sm font-medium text-foreground">Dados do aluno</h2>
                                <p className="text-xs text-muted-foreground">ID {aluno.id}</p>
                            </div>
                        </div>
                        {mostrarEditar ? (
                            onEditar ? (
                                <Button type="button" variant="outline" size="sm" onClick={onEditar}>
                                    <Pencil className="h-4 w-4" />
                                    Editar
                                </Button>
                            ) : (
                                <Button asChild variant="outline" size="sm">
                                    <Link href={hrefEditar}>
                                        <Pencil className="h-4 w-4" />
                                        Editar
                                    </Link>
                                </Button>
                            )
                        ) : null}
                    </div>
                    <dl className="grid gap-4 p-4 sm:grid-cols-2">
                        <Dado icon={User} rotulo="Nome" valor={aluno.name} />
                        <Dado icon={User} rotulo="Professor" valor="Taua" />
                        <Dado icon={Tag} rotulo="Plano" valor={aluno.plano} />
                        <Dado icon={Tag} rotulo="Categoria" valor={aluno.categoria} />
                        <Dado icon={Calendar} rotulo="Data de nascimento" valor={aluno.data_nascimento} />
                        <Dado icon={Calendar} rotulo="Data de início" valor={aluno.data_inicio} />
                        <Dado icon={CalendarClock} rotulo="Data de troca" valor={aluno.data_troca} />
                        <Dado icon={Pill} rotulo="Saúde / medicamento" valor={aluno.saude_medicamento || saudeVazio} />
                        <Dado icon={Heart} rotulo="Objetivo" valor={aluno.objetivo || '—'} />
                    </dl>
                </section>

                <section className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
                    <h2 className="border-b border-border px-4 py-3 text-sm font-medium text-foreground">Treinos concluídos</h2>
                    {treinosConcluidos.length === 0 ? (
                        <p className="px-4 py-8 text-center text-sm text-muted-foreground">Nenhum treino concluído ainda.</p>
                    ) : (
                        <ul className="max-h-96 divide-y divide-border overflow-auto">
                            {treinosConcluidos.map((item) => (
                                <li key={item.id} className="flex items-center justify-between gap-3 px-4 py-3">
                                    <div className="min-w-0">
                                        <p className="font-medium text-foreground">Treino {item.tipo}</p>
                                        <p className="text-xs text-muted-foreground">
                                            {item.data} · {item.hora}
                                        </p>
                                    </div>
                                    <Concluido />
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>
        </div>
    );
}

function Resumo({
    icon: Icon,
    rotulo,
    valor,
    iconBg,
    iconColor,
    valueColor = 'text-foreground',
}: {
    icon: LucideIcon;
    rotulo: string;
    valor: string;
    iconBg: string;
    iconColor: string;
    valueColor?: string;
}) {
    return (
        <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 shadow-sm">
            <div className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-xl', iconBg)}>
                <Icon className={cn('h-5 w-5', iconColor)} />
            </div>
            <div className="min-w-0">
                <p className="text-sm text-muted-foreground">{rotulo}</p>
                <p className={cn('text-base font-bold leading-tight', valueColor)}>{valor}</p>
            </div>
        </div>
    );
}

function Dado({ icon: Icon, rotulo, valor }: { icon: LucideIcon; rotulo: string; valor: string }) {
    return (
        <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                <Icon className="h-4 w-4" />
            </span>
            <div className="min-w-0">
                <dt className="text-xs text-muted-foreground">{rotulo}</dt>
                <dd className="text-sm font-medium text-foreground">{valor}</dd>
            </div>
        </div>
    );
}

function Concluido() {
    return (
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-success/20 bg-success/10 px-2 py-0.5 text-xs font-medium text-success">
            <CircleCheck className="h-3.5 w-3.5" />
            Concluído
        </span>
    );
}
