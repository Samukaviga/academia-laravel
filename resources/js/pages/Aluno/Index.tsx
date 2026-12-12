import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { FichaAluno, type AlunoFicha, type TreinoConcluido } from '@/components/aluno/FichaAluno';
import { PageHeader } from '@/components/layout/PageHeader';
import AppLayout from '@/Layouts/AppLayout';

type Props = {
    aluno: AlunoFicha;
    treinosConcluidos: TreinoConcluido[];
};

export default function Index({ aluno, treinosConcluidos }: Props) {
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
                />
            </div>
        </>
    );
}

Index.layout = (page: ReactNode) => <AppLayout>{page}</AppLayout>;
