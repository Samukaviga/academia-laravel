import { Head, Link, useForm } from '@inertiajs/react';
import { CalendarClock, ChevronRight } from 'lucide-react';
import { useCallback, useState, type FormEvent, type ReactNode } from 'react';
import { EditarDadosDialog } from '@/components/aluno/EditarDadosDialog';
import { FichaAluno, type AlunoFicha, type TreinoConcluido } from '@/components/aluno/FichaAluno';
import { PageHeader } from '@/components/layout/PageHeader';
import AppLayout from '@/Layouts/AppLayout';
import type { AgendamentoAvaliacaoAviso } from '@/types';

type AlunoPagina = AlunoFicha & {
    data_nascimento_input: string;
};

type Props = {
    aluno: AlunoPagina;
    treinosConcluidos: TreinoConcluido[];
    agendamentoAvaliacao: AgendamentoAvaliacaoAviso | null;
};

export default function Index({ aluno, treinosConcluidos, agendamentoAvaliacao }: Props) {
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
                {agendamentoAvaliacao ? (
                    <Link
                        href="/alunos/avaliacao-fisica"
                        className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 shadow-sm transition-colors hover:border-primary/40"
                    >
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                            <CalendarClock className="h-6 w-6" />
                        </span>
                        <span className="min-w-0 flex-1">
                            <span className="block text-sm text-muted-foreground">Avaliação física</span>
                            <span className="block font-medium text-foreground">
                                {agendamentoAvaliacao.data_exibicao} · {agendamentoAvaliacao.hora_inicio}–{agendamentoAvaliacao.hora_fim}
                            </span>
                        </span>
                        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                    </Link>
                ) : null}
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
