import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import { InputError } from '@/components/InputError';
import { CamposExercicio, type ExercicioOpcao } from '@/components/professor/CamposExercicio';
import { niveis, selectClass } from '@/components/professor/agrupamentos';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/Layouts/AppLayout';

type TreinoItem = {
    id: number;
    rotulo: string;
    nome: string | null;
    serie: string | null;
};

type Props = {
    tipo: string;
    alunoId: number;
    treinos: TreinoItem[];
    exercicios: ExercicioOpcao[];
};

export default function TreinoAluno({ tipo, alunoId, treinos, exercicios }: Props) {
    const erros = usePage().props.errors as Record<string, string>;
    const form = useForm({
        agrupamento: '',
        exercicio: '',
        serie: '',
        obs: '',
    });
    const pronto = useForm({
        nivel: '',
        tipo,
        id_aluno: alunoId,
    });

    const adicionar = (event: FormEvent) => {
        event.preventDefault();
        form.post(`/professor/${alunoId}/aluno/treino/${tipo}`, {
            preserveScroll: true,
            onSuccess: () => form.reset(),
        });
    };

    const aplicarPronto = (event: FormEvent) => {
        event.preventDefault();
        pronto.post('/professor/agrupamento/treino');
    };

    const excluir = (id: number) => {
        router.delete(`/professor/${id}/aluno/treino`, {
            data: { id: alunoId, tipo },
            preserveScroll: true,
        });
    };

    return (
        <>
            <Head title={`Treino ${tipo}`} />
            <div className="mx-auto max-w-3xl space-y-8">
                <div>
                    <Link href={`/professor/${alunoId}/aluno`} className="text-sm text-muted-foreground underline-offset-4 hover:underline">
                        Voltar
                    </Link>
                    <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">Treino {tipo}</h1>
                </div>

                {erros['mensagem.erro'] ? (
                    <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{erros['mensagem.erro']}</p>
                ) : null}

                <div className="space-y-3">
                    {treinos.length === 0 ? (
                        <p className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
                            Nenhum exercício neste treino.
                        </p>
                    ) : (
                        treinos.map((treino) => (
                            <div key={treino.id} className="rounded-xl border border-border bg-card p-4 shadow-sm">
                                <div className="flex items-start justify-between gap-3">
                                    <Link href={`/professor/aluno/gif/${treino.id}`} className="min-w-0">
                                        <p className="text-xs uppercase tracking-wide text-muted-foreground">{treino.rotulo}</p>
                                        <p className="text-lg font-semibold text-foreground">{treino.nome}</p>
                                        <p className="text-sm text-muted-foreground">{treino.serie}</p>
                                    </Link>
                                    <Button type="button" variant="destructive" size="sm" onClick={() => excluir(treino.id)}>
                                        Excluir
                                    </Button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <form onSubmit={adicionar} className="space-y-4 rounded-xl border border-border bg-card p-6 shadow-sm">
                    <h2 className="text-lg font-semibold text-foreground">Adicionar exercício</h2>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <CamposExercicio
                            agrupamento={form.data.agrupamento}
                            exercicio={form.data.exercicio}
                            exercicios={exercicios}
                            erroAgrupamento={form.errors.agrupamento}
                            erroExercicio={form.errors.exercicio}
                            onAgrupamento={(valor) => form.setData('agrupamento', valor)}
                            onExercicio={(valor) => form.setData('exercicio', valor)}
                        />
                        <div>
                            <Label htmlFor="serie">Série</Label>
                            <Input id="serie" value={form.data.serie} maxLength={50} className="mt-1" onChange={(event) => form.setData('serie', event.target.value)} />
                            <InputError message={form.errors.serie} />
                        </div>
                        <div>
                            <Label htmlFor="obs">OBS</Label>
                            <Input id="obs" value={form.data.obs} maxLength={50} className="mt-1" onChange={(event) => form.setData('obs', event.target.value)} />
                        </div>
                    </div>
                    <Button type="submit" disabled={form.processing}>
                        Adicionar
                    </Button>
                </form>

                <form onSubmit={aplicarPronto} className="space-y-4 rounded-xl border border-border bg-card p-6 shadow-sm">
                    <h2 className="text-lg font-semibold text-foreground">Treino pronto — {tipo}</h2>
                    <div>
                        <Label htmlFor="nivel">Treino</Label>
                        <select
                            id="nivel"
                            value={pronto.data.nivel}
                            onChange={(event) => pronto.setData('nivel', event.target.value)}
                            className={selectClass}
                        >
                            <option value="">Treino</option>
                            {niveis.map((nivel) => (
                                <option key={nivel.value} value={nivel.value}>
                                    {nivel.label}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <Button type="submit" disabled={pronto.processing}>
                            Adicionar
                        </Button>
                        <Button asChild variant="outline">
                            <Link href={`/professor/agrupamentos/${tipo}`}>Editar agrupamentos</Link>
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}

TreinoAluno.layout = (page: ReactNode) => <AppLayout>{page}</AppLayout>;
