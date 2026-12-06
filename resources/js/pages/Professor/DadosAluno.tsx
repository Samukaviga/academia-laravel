import { Head, router } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { FichaAluno, type AlunoFicha, type TreinoConcluido } from '@/components/aluno/FichaAluno';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import AppLayout from '@/Layouts/AppLayout';

type Props = {
    aluno: AlunoFicha;
    treinosConcluidos: TreinoConcluido[];
};

export default function DadosAluno({ aluno, treinosConcluidos }: Props) {
    const liberarTreinoD = () => {
        router.delete(`/professor/${aluno.id}/aluno/treinoAdicional`, { preserveScroll: true });
    };

    return (
        <>
            <Head title={aluno.name} />
            <div className="mx-auto max-w-5xl space-y-6">
                <PageHeader
                    backHref="/professor"
                    backLabel="Alunos"
                    title={aluno.name}
                    description="Treinos e dados deste aluno."
                />
                <FichaAluno
                    aluno={aluno}
                    treinosConcluidos={treinosConcluidos}
                    hrefTreino={(tipo) => `/professor/${aluno.id}/aluno/treino/${tipo}`}
                    hrefEditar={`/professor/${aluno.id}/aluno/editar`}
                    saudeVazio="—"
                    acao={
                        <Button type="button" variant="outline" onClick={liberarTreinoD} disabled={aluno.treino_adicional}>
                            {aluno.treino_adicional ? 'Treino D liberado' : 'Liberar treino D'}
                        </Button>
                    }
                />
            </div>
        </>
    );
}

DadosAluno.layout = (page: ReactNode) => <AppLayout>{page}</AppLayout>;
