import { Head, useForm } from '@inertiajs/react';
import { useCallback, useState, type FormEvent, type ReactNode } from 'react';
import { EditarDadosDialog } from '@/components/aluno/EditarDadosDialog';
import { FichaAluno, type AlunoFicha, type TreinoConcluido } from '@/components/aluno/FichaAluno';
import { PageHeader } from '@/components/layout/PageHeader';
import AppLayout from '@/Layouts/AppLayout';

type AlunoPagina = AlunoFicha & {
    data_nascimento_input: string;
};

type Props = {
    aluno: AlunoPagina;
    treinosConcluidos: TreinoConcluido[];
};

export default function Index({ aluno, treinosConcluidos }: Props) {
    const [editando, setEditando] = useState(false);
    const form = useForm({
        name: aluno.name,
        data_nascimento: aluno.data_nascimento_input,
        saude_medicamento: aluno.saude_medicamento ?? '',
        objetivo: aluno.objetivo ?? '',
    });

    const abrirEdicao = () => {
        form.clearErrors();
        form.setData({
            name: aluno.name,
            data_nascimento: aluno.data_nascimento_input,
            saude_medicamento: aluno.saude_medicamento ?? '',
            objetivo: aluno.objetivo ?? '',
        });
        setEditando(true);
    };

    const fecharEdicao = useCallback(() => setEditando(false), []);

    const salvar = (event: FormEvent) => {
        event.preventDefault();
        form.put(`/alunos/${aluno.id}/atualizar`, {
            preserveScroll: true,
            onSuccess: () => setEditando(false),
        });
    };

    return (
        <>
            <Head title="Início" />
            <div className="mx-auto max-w-5xl space-y-6">
                <PageHeader title="Seja bem-vindo" description="Escolha o treino do dia ou confira seus dados." />
                <FichaAluno
                    aluno={aluno}
                    treinosConcluidos={treinosConcluidos}
                    hrefTreino={(tipo) => `/aluno/${aluno.id}/treino/${tipo}`}
                    hrefEditar={`/alunos/${aluno.id}/editar`}
                    saudeVazio="Sem problemas de saúde"
                    mostrarResumo={false}
                    onEditar={abrirEdicao}
                />
            </div>
            <EditarDadosDialog
                aberto={editando}
                nome={form.data.name}
                dataNascimento={form.data.data_nascimento}
                saude={form.data.saude_medicamento}
                objetivo={form.data.objetivo}
                erroNome={form.errors.name}
                erroNascimento={form.errors.data_nascimento}
                erroSaude={form.errors.saude_medicamento}
                erroObjetivo={form.errors.objetivo}
                processando={form.processing}
                onNome={(valor) => form.setData('name', valor)}
                onNascimento={(valor) => form.setData('data_nascimento', valor)}
                onSaude={(valor) => form.setData('saude_medicamento', valor)}
                onObjetivo={(valor) => form.setData('objetivo', valor)}
                onSubmit={salvar}
                onFechar={fecharEdicao}
            />
        </>
    );
}

Index.layout = (page: ReactNode) => <AppLayout>{page}</AppLayout>;
