import { Head, router, useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import type { ExercicioOpcao } from '@/components/professor/CamposExercicio';
import { FormExercicio } from '@/components/treino/FormExercicio';
import { ListaExercicios, type ExercicioTreinoItem } from '@/components/treino/ListaExercicios';
import { niveis } from '@/constants/agrupamentos';
import AppLayout from '@/Layouts/AppLayout';

type Props = {
    tipo: string;
    nivel: string;
    agrupamentos: ExercicioTreinoItem[];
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
                <PageHeader
                    backHref={`/professor/agrupamentos/${tipo}`}
                    backLabel={`Agrupamentos ${tipo}`}
                    title={`Treino ${tipo} — ${titulo}`}
                />

                <ListaExercicios itens={agrupamentos} vazio="Nenhum exercício neste agrupamento." onExcluir={excluir} />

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
            </div>
        </>
    );
}

EditarAgrupamento.layout = (page: ReactNode) => <AppLayout>{page}</AppLayout>;
