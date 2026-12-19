import { Head, router, useForm } from '@inertiajs/react';
import { Banknote, CalendarClock, Pencil } from 'lucide-react';
import { useCallback, useState, type FormEvent, type ReactNode } from 'react';
import { FichaAluno, type AlunoFicha, type TreinoConcluido } from '@/components/aluno/FichaAluno';
import { PageHeader } from '@/components/layout/PageHeader';
import { EditarAlunoDialog } from '@/components/professor/EditarAlunoDialog';
import { HistoricoAlteracoes, type AlteracaoTreino } from '@/components/professor/HistoricoAlteracoes';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import AppLayout from '@/Layouts/AppLayout';

type PlanoOpcao = {
    id: number;
    nome: string;
};

type AssinaturaOpcao = {
    id: number;
    nome: string;
};

type AlunoPagina = AlunoFicha & {
    data_nascimento_input: string;
    data_inicio_input: string;
    data_troca_input: string;
    plano_id: number | null;
    categoria_valor: string;
    assinatura_id: number | null;
    dia_vencimento: number | null;
};

type MensalidadeFicha = {
    dia: string;
    valor: string;
    status: string;
    pago_ate: string | null;
    pago: boolean;
};

type Props = {
    aluno: AlunoPagina;
    planos: PlanoOpcao[];
    assinaturas: AssinaturaOpcao[];
    mensalidade: MensalidadeFicha | null;
    treinosConcluidos: TreinoConcluido[];
    alteracoes: AlteracaoTreino[];
};

export default function DadosAluno({ aluno, planos, assinaturas, mensalidade, treinosConcluidos, alteracoes }: Props) {
    const [editando, setEditando] = useState(false);
    const [acaoTreinoD, setAcaoTreinoD] = useState<'liberar' | 'bloquear' | null>(null);
    const form = useForm({
        name: aluno.name,
        data_nascimento: aluno.data_nascimento_input,
        saude_medicamento: aluno.saude_medicamento ?? '',
        objetivo: aluno.objetivo ?? '',
        data_inicio: aluno.data_inicio_input,
        data_troca: aluno.data_troca_input,
        plano_id: (aluno.plano_id ?? '') as number | '',
        categoria: aluno.categoria_valor || 'academia',
        assinatura_id: (aluno.assinatura_id ?? '') as number | '',
        dia_vencimento: (aluno.dia_vencimento ?? '') as number | '',
    });

    const confirmarTreinoD = () => {
        if (acaoTreinoD === 'liberar') {
            router.post(`/professor/${aluno.id}/aluno/treinoAdicional`, {}, { preserveScroll: true });
        } else if (acaoTreinoD === 'bloquear') {
            router.delete(`/professor/${aluno.id}/aluno/treinoAdicional`, { preserveScroll: true });
        }

        setAcaoTreinoD(null);
    };

    const fecharTreinoD = useCallback(() => setAcaoTreinoD(null), []);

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
            categoria: aluno.categoria_valor || 'academia',
            assinatura_id: aluno.assinatura_id ?? '',
            dia_vencimento: aluno.dia_vencimento ?? '',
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
                    backHref="/professor/alunos"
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
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => setAcaoTreinoD(aluno.treino_adicional ? 'bloquear' : 'liberar')}
                            >
                                {aluno.treino_adicional ? 'Bloquear treino D' : 'Liberar treino D'}
                            </Button>
                        </div>
                    }
                />
                {mensalidade ? (
                    <section className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
                            <div className="flex min-w-0 items-center gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                                    <Banknote className="h-5 w-5" />
                                </div>
                                <div className="min-w-0">
                                    <h2 className="text-sm font-medium text-foreground">Mensalidade</h2>
                                    <p className="text-xs text-muted-foreground">Vencimento e pagamento deste mês.</p>
                                </div>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <Button
                                    type="button"
                                    size="sm"
                                    disabled={mensalidade.pago}
                                    onClick={() => router.post(`/professor/${aluno.id}/aluno/mensalidade/pagar`, {}, { preserveScroll: true })}
                                >
                                    Marcar pago
                                </Button>
                                {mensalidade.pago ? (
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        onClick={() =>
                                            router.post(`/professor/${aluno.id}/aluno/mensalidade/antecipar`, {}, { preserveScroll: true })
                                        }
                                    >
                                        Antecipar próximo mês
                                    </Button>
                                ) : null}
                            </div>
                        </div>
                        <dl className="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-4">
                            <div className="flex items-start gap-3">
                                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                                    <CalendarClock className="h-4 w-4" />
                                </span>
                                <div className="min-w-0">
                                    <dt className="text-xs text-muted-foreground">Dia de vencimento</dt>
                                    <dd className="text-sm font-medium text-foreground">{mensalidade.dia}</dd>
                                </div>
                            </div>
                            <div>
                                <dt className="text-xs text-muted-foreground">Valor</dt>
                                <dd className="text-sm font-medium text-foreground">{mensalidade.valor}</dd>
                            </div>
                            <div>
                                <dt className="text-xs text-muted-foreground">Status do mês</dt>
                                <dd className="text-sm font-medium text-foreground">{mensalidade.status}</dd>
                            </div>
                            {mensalidade.pago_ate ? (
                                <div>
                                    <dt className="text-xs text-muted-foreground">Pago até</dt>
                                    <dd className="text-sm font-medium text-foreground">{mensalidade.pago_ate}</dd>
                                </div>
                            ) : null}
                        </dl>
                    </section>
                ) : null}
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
                categoria={form.data.categoria}
                assinaturaId={form.data.assinatura_id}
                assinaturas={assinaturas}
                diaVencimento={form.data.dia_vencimento}
                erroNome={form.errors.name}
                erroNascimento={form.errors.data_nascimento}
                erroSaude={form.errors.saude_medicamento}
                erroObjetivo={form.errors.objetivo}
                erroInicio={form.errors.data_inicio}
                erroTroca={form.errors.data_troca}
                erroPlano={form.errors.plano_id}
                erroCategoria={form.errors.categoria}
                erroAssinatura={form.errors.assinatura_id}
                erroDiaVencimento={form.errors.dia_vencimento}
                processando={form.processing}
                onNome={(valor) => form.setData('name', valor)}
                onNascimento={(valor) => form.setData('data_nascimento', valor)}
                onSaude={(valor) => form.setData('saude_medicamento', valor)}
                onObjetivo={(valor) => form.setData('objetivo', valor)}
                onInicio={(valor) => form.setData('data_inicio', valor)}
                onTroca={(valor) => form.setData('data_troca', valor)}
                onPlano={(valor) => form.setData('plano_id', valor)}
                onCategoria={(valor) =>
                    form.setData({
                        ...form.data,
                        categoria: valor,
                        assinatura_id: valor === 'assinante' ? form.data.assinatura_id : '',
                    })
                }
                onAssinatura={(valor) => form.setData('assinatura_id', valor)}
                onDiaVencimento={(valor) => form.setData('dia_vencimento', valor)}
                onSubmit={salvar}
                onFechar={fecharEdicao}
            />
            <ConfirmDialog
                aberto={acaoTreinoD !== null}
                titulo={acaoTreinoD === 'bloquear' ? 'Bloquear treino D' : 'Liberar treino D'}
                descricao={
                    acaoTreinoD === 'bloquear'
                        ? `Bloquear o treino D de ${aluno.name}? O treino some para o aluno e os exercícios permanecem.`
                        : `Liberar o treino D de ${aluno.name}? O aluno passa a ver o treino D.`
                }
                rotuloConfirmar={acaoTreinoD === 'bloquear' ? 'Bloquear' : 'Liberar'}
                destrutivo={acaoTreinoD === 'bloquear'}
                onConfirmar={confirmarTreinoD}
                onFechar={fecharTreinoD}
            />
        </>
    );
}

DadosAluno.layout = (page: ReactNode) => <AppLayout>{page}</AppLayout>;
