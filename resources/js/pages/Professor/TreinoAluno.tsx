import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { FormExercicio } from '@/components/treino/FormExercicio';
import { ListaExercicios, type ExercicioTreinoItem } from '@/components/treino/ListaExercicios';
import type { ExercicioOpcao } from '@/components/professor/CamposExercicio';
import { niveis } from '@/constants/agrupamentos';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import AppLayout from '@/Layouts/AppLayout';

type Props = {
    tipo: string;
    alunoId: number;
    treinos: ExercicioTreinoItem[];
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
                <PageHeader backHref={`/professor/${alunoId}/aluno`} backLabel="Voltar" title={`Treino ${tipo}`} />

                {erros['mensagem.erro'] ? (
                    <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{erros['mensagem.erro']}</p>
                ) : null}

                <ListaExercicios
                    itens={treinos}
                    vazio="Nenhum exercício neste treino."
                    href={(treino) => `/professor/aluno/gif/${treino.id}`}
                    onExcluir={excluir}
                />

                <FormExercicio
                    agrupamento={form.data.agrupamento}
                    exercicio={form.data.exercicio}
                    serie={form.data.serie}
                    obs={form.data.obs}
                    exercicios={exercicios}
                    erroAgrupamento={form.errors.agrupamento}
                    erroExercicio={form.errors.exercicio}
                    erroSerie={form.errors.serie}
                    processing={form.processing}
                    onAgrupamento={(valor) => form.setData('agrupamento', valor)}
                    onExercicio={(valor) => form.setData('exercicio', valor)}
                    onSerie={(valor) => form.setData('serie', valor)}
                    onObs={(valor) => form.setData('obs', valor)}
                    onSubmit={adicionar}
                />

                <form onSubmit={aplicarPronto} className="space-y-4 rounded-xl border border-border bg-card p-6 shadow-sm">
                    <h2 className="text-lg font-semibold text-foreground">Treino pronto — {tipo}</h2>
                    <div>
                        <Label htmlFor="nivel">Treino</Label>
                        <Select id="nivel" value={pronto.data.nivel} onChange={(event) => pronto.setData('nivel', event.target.value)}>
                            <option value="">Treino</option>
                            {niveis.map((nivel) => (
                                <option key={nivel.value} value={nivel.value}>
                                    {nivel.label}
                                </option>
                            ))}
                        </Select>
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
