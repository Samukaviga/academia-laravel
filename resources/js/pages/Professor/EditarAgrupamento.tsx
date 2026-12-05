import { Head, Link, router, useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import { InputError } from '@/components/InputError';
import { CamposExercicio, type ExercicioOpcao } from '@/components/professor/CamposExercicio';
import { niveis } from '@/components/professor/agrupamentos';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/Layouts/AppLayout';

type Item = {
    id: number;
    rotulo: string;
    nome: string | null;
    serie: string | null;
};

type Props = {
    tipo: string;
    nivel: string;
    agrupamentos: Item[];
    exercicios: ExercicioOpcao[];
};

export default function EditarAgrupamento({ tipo, nivel, agrupamentos, exercicios }: Props) {
    const titulo = niveis.find((item) => item.value === String(nivel))?.label ?? nivel;
    const form = useForm({
        agrupamento: '',
        exercicio: '',
        serie: '',
        obs: '',
        nivel,
        tipo,
    });

    const adicionar = (event: FormEvent) => {
        event.preventDefault();
        form.post('/professor/agrupamento/adicionar', {
            preserveScroll: true,
            onSuccess: () => form.reset('agrupamento', 'exercicio', 'serie', 'obs'),
        });
    };

    const excluir = (id: number) => {
        router.delete('/professor/agrupamento/deletar', {
            data: { id, agrupamento: tipo, nivel },
            preserveScroll: true,
        });
    };

    return (
        <>
            <Head title={`${titulo} — ${tipo}`} />
            <div className="mx-auto max-w-3xl space-y-8">
                <div>
                    <Link href={`/professor/agrupamentos/${tipo}`} className="text-sm text-muted-foreground underline-offset-4 hover:underline">
                        Agrupamentos {tipo}
                    </Link>
                    <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">
                        Treino {tipo} — {titulo}
                    </h1>
                </div>

                <div className="space-y-3">
                    {agrupamentos.length === 0 ? (
                        <p className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
                            Nenhum exercício neste agrupamento.
                        </p>
                    ) : (
                        agrupamentos.map((item) => (
                            <div key={item.id} className="flex items-start justify-between gap-3 rounded-xl border border-border bg-card p-4 shadow-sm">
                                <div>
                                    <p className="text-xs uppercase tracking-wide text-muted-foreground">{item.rotulo}</p>
                                    <p className="text-lg font-semibold text-foreground">{item.nome}</p>
                                    <p className="text-sm text-muted-foreground">{item.serie}</p>
                                </div>
                                <Button type="button" variant="destructive" size="sm" onClick={() => excluir(item.id)}>
                                    Excluir
                                </Button>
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
            </div>
        </>
    );
}

EditarAgrupamento.layout = (page: ReactNode) => <AppLayout>{page}</AppLayout>;
