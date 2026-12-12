import { Head, router, useForm } from '@inertiajs/react';
import { Pencil } from 'lucide-react';
import { useCallback, useState, type FormEvent, type ReactNode } from 'react';
import { FichaAluno, type AlunoFicha, type TreinoConcluido } from '@/components/aluno/FichaAluno';
import { PageHeader } from '@/components/layout/PageHeader';
import { EditarAlunoDialog } from '@/components/professor/EditarAlunoDialog';
import { HistoricoAlteracoes, type AlteracaoTreino } from '@/components/professor/HistoricoAlteracoes';
import { Button } from '@/components/ui/button';
import AppLayout from '@/Layouts/AppLayout';

type PlanoOpcao = {
    id: number;
    nome: string;
};

type AlunoPagina = AlunoFicha & {
    data_nascimento_input: string;
    data_inicio_input: string;
    data_troca_input: string;
    plano_id: number | null;
};

type Props = {
    aluno: AlunoPagina;
    planos: PlanoOpcao[];
    treinosConcluidos: TreinoConcluido[];
    alteracoes: AlteracaoTreino[];
};

export default function DadosAluno({ aluno, planos, treinosConcluidos, alteracoes }: Props) {
    const [editando, setEditando] = useState(false);
    const form = useForm({
        name: aluno.name,
        data_nascimento: aluno.data_nascimento_input,
        saude_medicamento: aluno.saude_medicamento ?? '',
        objetivo: aluno.objetivo ?? '',
        data_inicio: aluno.data_inicio_input,
        data_troca: aluno.data_troca_input,
        plano_id: (aluno.plano_id ?? '') as number | '',
    });

    const liberarTreinoD = () => {
        router.delete(`/professor/${aluno.id}/aluno/treinoAdicional`, { preserveScroll: true });
    };

    const abrirEdicao = () => {
        form.clearErrors();
        form.setData({
            name: aluno.name,
            data_nascimento: aluno.data_nascimento_input,
            saude_medicamento: aluno.saude_medicamento ?? '',
            objetivo: aluno.objetivo ?? '',
            data_inicio: aluno.data_inicio_input,
            data_troca: aluno.data_troca_input,
            plano_id: aluno.plano_id ?? '',
        });
        setEditando(true);
    };

    const fecharEdicao = useCallback(() => setEditando(false), []);

    const salvar = (event: FormEvent) => {
        event.preventDefault();
        form.put(`/professor/${aluno.id}/aluno/editar`, {
            preserveScroll: true,
            onSuccess: () => setEditando(false),
        });
    };

    return (
        <>
            <Head title={aluno.name} />
            <div className="space-y-6">
                <PageHeader
                    backHref="/professor"
                    backLabel="Alunos"
                    title={aluno.name}
                    description={`ID ${aluno.id} · Treinos e dados deste aluno.`}
                    titleClassName="font-bold"
                    actions={
                        <div className="flex flex-wrap gap-2">
                            <Button type="button" variant="outline" size="sm" onClick={abrirEdicao}>
                                <Pencil className="h-4 w-4" />
                                Editar
                            </Button>
                            <Button type="button" size="sm" variant="outline" onClick={liberarTreinoD} disabled={aluno.treino_adicional}>
                                {aluno.treino_adicional ? 'Treino D liberado' : 'Liberar treino D'}
                            </Button>
                        </div>
                    }
                />
                <FichaAluno
                    aluno={aluno}
                    treinosConcluidos={treinosConcluidos}
                    hrefTreino={(tipo) => `/professor/${aluno.id}/aluno/treino/${tipo}`}
                    hrefEditar={`/professor/${aluno.id}/aluno/editar`}
                    saudeVazio="—"
                    onEditar={abrirEdicao}
                />
                <HistoricoAlteracoes itens={alteracoes} />
            </div>
            <EditarAlunoDialog
                aberto={editando}
                nome={form.data.name}
                dataNascimento={form.data.data_nascimento}
                saude={form.data.saude_medicamento}
                objetivo={form.data.objetivo}
                dataInicio={form.data.data_inicio}
                dataTroca={form.data.data_troca}
                planoId={form.data.plano_id}
                planos={planos}
                erroNome={form.errors.name}
                erroNascimento={form.errors.data_nascimento}
                erroSaude={form.errors.saude_medicamento}
                erroObjetivo={form.errors.objetivo}
                erroInicio={form.errors.data_inicio}
                erroTroca={form.errors.data_troca}
                erroPlano={form.errors.plano_id}
                processando={form.processing}
                onNome={(valor) => form.setData('name', valor)}
                onNascimento={(valor) => form.setData('data_nascimento', valor)}
                onSaude={(valor) => form.setData('saude_medicamento', valor)}
                onObjetivo={(valor) => form.setData('objetivo', valor)}
                onInicio={(valor) => form.setData('data_inicio', valor)}
                onTroca={(valor) => form.setData('data_troca', valor)}
                onPlano={(valor) => form.setData('plano_id', valor)}
                onSubmit={salvar}
                onFechar={fecharEdicao}
            />
        </>
    );
}

DadosAluno.layout = (page: ReactNode) => <AppLayout>{page}</AppLayout>;
