import { Head, router, useForm, usePage } from '@inertiajs/react';
import { Ban, CalendarDays, Clock, type LucideIcon } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { AvaliacaoAgenda } from '@/components/avaliacao/AvaliacaoAgenda';
import { AvaliacaoBloqueios } from '@/components/avaliacao/AvaliacaoBloqueios';
import { AvaliacaoDialogos } from '@/components/avaliacao/AvaliacaoDialogos';
import { AvaliacaoDisponibilidade } from '@/components/avaliacao/AvaliacaoDisponibilidade';
import type { Agendamento, Bloqueio, BloqueioSemana, DiaSemana, Faixa, Livre, Slot } from '@/components/avaliacao/tipos';
import { PageHeader } from '@/components/layout/PageHeader';
import AppLayout from '@/Layouts/AppLayout';
import { cn } from '@/lib/utils';

type Props = {
    data: string;
    dataMin: string;
    dataMax: string;
    duracao: number;
    intervalo: number;
    faixas: Faixa[];
    dias: DiaSemana[];
    slots: Slot[];
    bloqueios: Bloqueio[];
    bloqueiosSemana: BloqueioSemana[];
    alunos: { id: number; nome: string }[];
    livresHorizonte?: Livre[];
    datasComAgendamento: string[];
};

type Secao = 'agenda' | 'disponibilidade' | 'bloqueios';

const CHAVE_SECAO = 'professor.avaliacao.secao';

const VISITA = {
    preserveState: true,
    preserveScroll: true,
    async: true,
} as const;

const PROPS_AGENDA = ['data', 'slots', 'datasComAgendamento', 'flash', 'alertasAvaliacao'] as const;
const PROPS_FAIXA = ['faixas', 'slots', 'flash'] as const;
const PROPS_BLOQUEIO_SEMANA = ['bloqueiosSemana', 'slots', 'flash'] as const;
const PROPS_BLOQUEIO = ['bloqueios', 'slots', 'flash'] as const;
const PROPS_CONFIG = ['duracao', 'intervalo', 'slots', 'flash'] as const;

function secaoSalva(): Secao | null {
    if (typeof window === 'undefined') {
        return null;
    }

    const salva = window.sessionStorage.getItem(CHAVE_SECAO);

    return salva === 'agenda' || salva === 'disponibilidade' || salva === 'bloqueios' ? salva : null;
}

function secaoInicial(erros: Partial<Record<string, string>>): Secao {
    if (erros.aluno_id || erros.agendamento) {
        return 'agenda';
    }

    if (erros.dia_inteiro || (erros.motivo && erros.data)) {
        return 'bloqueios';
    }

    if (erros.duracao_minutos || erros.intervalo_minutos || erros.dia_semana || erros.motivo) {
        return 'disponibilidade';
    }

    if (erros.data && !erros.aluno_id) {
        return 'bloqueios';
    }

    if (erros.hora_inicio || erros.hora_fim) {
        return secaoSalva() ?? 'disponibilidade';
    }

    return secaoSalva() ?? 'agenda';
}

export default function AvaliacaoFisica({
    data,
    dataMin,
    dataMax,
    duracao,
    intervalo,
    faixas,
    dias,
    slots,
    bloqueios,
    bloqueiosSemana,
    alunos,
    livresHorizonte = [],
    datasComAgendamento,
}: Props) {
    const errosPagina = usePage().props.errors as Partial<Record<string, string>>;
    const [secao, setSecao] = useState<Secao>(() => secaoInicial(errosPagina));
    const [faixaDialogo, setFaixaDialogo] = useState<Faixa | 'nova' | null>(null);
    const [bloqueioAberto, setBloqueioAberto] = useState(false);
    const [marcando, setMarcando] = useState<Slot | null>(null);
    const [reagendando, setReagendando] = useState<Agendamento | null>(null);
    const [cancelando, setCancelando] = useState<Agendamento | null>(null);
    const [excluindoFaixa, setExcluindoFaixa] = useState<Faixa | null>(null);
    const [excluindoBloqueio, setExcluindoBloqueio] = useState<Bloqueio | null>(null);
    const [excluindoBloqueioSemana, setExcluindoBloqueioSemana] = useState<BloqueioSemana | null>(null);
    const [dia, setDia] = useState(data);
    const [atualizando, setAtualizando] = useState(false);
    const [carregandoLivres, setCarregandoLivres] = useState(false);
    const [confirmando, setConfirmando] = useState(false);

    useEffect(() => {
        setDia(data);
    }, [data]);

    const formConfig = useForm({
        duracao_minutos: duracao,
        intervalo_minutos: intervalo,
        data_agenda: data,
    });
    const formFaixa = useForm({
        dia_semana: 1,
        hora_inicio: '08:00',
        hora_fim: '12:00',
        data_agenda: data,
    });
    const formBloqueio = useForm({
        data,
        dia_inteiro: true as boolean,
        hora_inicio: '08:00',
        hora_fim: '12:00',
        motivo: '',
        data_agenda: data,
    });
    const formBloqueioSemana = useForm({
        dia_semana: 1,
        hora_inicio: '08:00',
        hora_fim: '09:00',
        motivo: '',
        data_agenda: data,
    });
    const formMarcar = useForm({
        aluno_id: '',
        data,
        hora_inicio: '',
        data_agenda: data,
    });
    const formReagendar = useForm({
        data,
        hora_inicio: '',
        data_agenda: data,
    });

    const escolher = (proxima: Secao) => {
        setSecao(proxima);
        window.sessionStorage.setItem(CHAVE_SECAO, proxima);
        window.requestAnimationFrame(() => document.getElementById(`secao-${proxima}`)?.focus());
    };

    const trocarData = (proxima: string) => {
        if (!proxima || proxima === dia) {
            return;
        }

        setDia(proxima);
        setAtualizando(true);
        router.get('/professor/avaliacao-fisica', { data: proxima }, {
            ...VISITA,
            only: ['data', 'slots', 'flash'],
            replace: true,
            onFinish: () => setAtualizando(false),
        });
    };

    const livresDaData = useMemo(
        () => livresHorizonte.filter((item) => item.data === formReagendar.data.data),
        [livresHorizonte, formReagendar.data.data],
    );

    const abrirFaixaNova = () => {
        formFaixa.clearErrors();
        formFaixa.setData({ dia_semana: 1, hora_inicio: '08:00', hora_fim: '12:00', data_agenda: data });
        setFaixaDialogo('nova');
    };

    const abrirFaixaEditar = (faixa: Faixa) => {
        formFaixa.clearErrors();
        formFaixa.setData({
            dia_semana: faixa.dia_semana,
            hora_inicio: faixa.hora_inicio,
            hora_fim: faixa.hora_fim,
            data_agenda: data,
        });
        formBloqueioSemana.clearErrors();
        formBloqueioSemana.setData({
            dia_semana: faixa.dia_semana,
            hora_inicio: faixa.hora_inicio,
            hora_fim: faixa.hora_fim,
            motivo: '',
            data_agenda: data,
        });
        setFaixaDialogo(faixa);
    };

    const fecharFaixa = useCallback(() => setFaixaDialogo(null), []);
    const fecharBloqueio = useCallback(() => setBloqueioAberto(false), []);
    const fecharMarcar = useCallback(() => setMarcando(null), []);
    const fecharReagendar = useCallback(() => setReagendando(null), []);
    const fecharConfirmacao = useCallback(() => {
        if (confirmando) {
            return;
        }

        setCancelando(null);
        setExcluindoFaixa(null);
        setExcluindoBloqueio(null);
        setExcluindoBloqueioSemana(null);
    }, [confirmando]);

    const salvarFaixa = (event: FormEvent) => {
        event.preventDefault();
        const opcoes = {
            ...VISITA,
            only: [...PROPS_FAIXA],
            onSuccess: () => setFaixaDialogo(null),
        };

        if (faixaDialogo === 'nova') {
            formFaixa.post('/professor/avaliacao-fisica/faixas', opcoes);
            return;
        }

        if (faixaDialogo) {
            formFaixa.put(`/professor/avaliacao-fisica/faixas/${faixaDialogo.id}`, opcoes);
        }
    };

    const confirmarCancelamento = () => {
        if (!cancelando || confirmando) {
            return;
        }

        setConfirmando(true);
        router.post(
            `/professor/avaliacao-fisica/agendamentos/${cancelando.id}/cancelar`,
            { data_agenda: data },
            {
                ...VISITA,
                only: [...PROPS_AGENDA],
                onFinish: () => {
                    setConfirmando(false);
                    setCancelando(null);
                },
            },
        );
    };

    const confirmarRemoverFaixa = () => {
        if (!excluindoFaixa || confirmando) {
            return;
        }

        setConfirmando(true);
        router.delete(`/professor/avaliacao-fisica/faixas/${excluindoFaixa.id}`, {
            data: { data_agenda: data },
            ...VISITA,
            only: [...PROPS_FAIXA],
            onFinish: () => {
                setConfirmando(false);
                setExcluindoFaixa(null);
            },
        });
    };

    const confirmarRemoverBloqueio = () => {
        if (!excluindoBloqueio || confirmando) {
            return;
        }

        setConfirmando(true);
        router.delete(`/professor/avaliacao-fisica/bloqueios/${excluindoBloqueio.id}`, {
            data: { data_agenda: data },
            ...VISITA,
            only: [...PROPS_BLOQUEIO],
            onFinish: () => {
                setConfirmando(false);
                setExcluindoBloqueio(null);
            },
        });
    };

    const confirmarRemoverBloqueioSemana = () => {
        if (!excluindoBloqueioSemana || confirmando) {
            return;
        }

        setConfirmando(true);
        router.delete(`/professor/avaliacao-fisica/bloqueios-semana/${excluindoBloqueioSemana.id}`, {
            data: { data_agenda: data },
            ...VISITA,
            only: [...PROPS_BLOQUEIO_SEMANA],
            onFinish: () => {
                setConfirmando(false);
                setExcluindoBloqueioSemana(null);
            },
        });
    };

    const abas: { id: Secao; label: string; detalhe: string; icon: LucideIcon }[] = [
        { id: 'agenda', label: 'Agenda', detalhe: 'Horários do dia', icon: CalendarDays },
        { id: 'disponibilidade', label: 'Disponibilidade', detalhe: 'Dias, faixas e bloqueios', icon: Clock },
        { id: 'bloqueios', label: 'Bloqueios', detalhe: `${bloqueios.length} ativos`, icon: Ban },
    ];

    return (
        <>
            <Head title="Avaliação física" />
            <div className="space-y-6">
                <PageHeader
                    title="Avaliação física"
                    description="Agenda da academia: horários, bloqueios e avaliações marcadas."
                    titleClassName="font-bold"
                />

                <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm md:grid md:grid-cols-[240px_minmax(0,1fr)]">
                    <nav
                        className="flex flex-col gap-1 border-b border-border bg-muted/40 p-3 md:border-b-0 md:border-r"
                        role="tablist"
                        aria-orientation="vertical"
                        aria-label="Seções"
                        onKeyDown={(event) => {
                            const atual = abas.findIndex((aba) => aba.id === secao);
                            const proxima =
                                event.key === 'ArrowDown' || event.key === 'ArrowRight'
                                    ? abas[(atual + 1) % abas.length]
                                    : event.key === 'ArrowUp' || event.key === 'ArrowLeft'
                                      ? abas[(atual - 1 + abas.length) % abas.length]
                                      : null;

                            if (!proxima) {
                                return;
                            }

                            event.preventDefault();
                            escolher(proxima.id);
                        }}
                    >
                        {abas.map((aba) => {
                            const Icon = aba.icon;
                            const ativa = secao === aba.id;

                            return (
                                <button
                                    key={aba.id}
                                    type="button"
                                    role="tab"
                                    id={`secao-${aba.id}`}
                                    aria-selected={ativa}
                                    aria-controls={`painel-${aba.id}`}
                                    tabIndex={ativa ? 0 : -1}
                                    onClick={() => escolher(aba.id)}
                                    className={cn(
                                        'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors',
                                        ativa
                                            ? 'bg-background text-foreground shadow-sm'
                                            : 'text-muted-foreground hover:bg-background/70 hover:text-foreground',
                                    )}
                                >
                                    <span
                                        className={cn(
                                            'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
                                            ativa ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground',
                                        )}
                                    >
                                        <Icon className="h-4 w-4" />
                                    </span>
                                    <span className="min-w-0">
                                        <span className="block text-sm font-medium">{aba.label}</span>
                                        <span className="block truncate text-xs text-muted-foreground">{aba.detalhe}</span>
                                    </span>
                                </button>
                            );
                        })}
                    </nav>

                    <div>
                        <AvaliacaoAgenda
                            hidden={secao !== 'agenda'}
                            dia={dia}
                            data={data}
                            dataMin={dataMin}
                            dataMax={dataMax}
                            datasComAgendamento={datasComAgendamento}
                            slots={slots}
                            atualizando={atualizando}
                            erroAgendamento={errosPagina.agendamento}
                            onSelecionar={trocarData}
                            onMarcar={(slot) => {
                                formMarcar.clearErrors();
                                formMarcar.setData({
                                    aluno_id: '',
                                    data,
                                    hora_inicio: slot.hora_inicio,
                                    data_agenda: data,
                                });
                                setMarcando(slot);
                            }}
                            onReagendar={(atual) => {
                                formReagendar.clearErrors();
                                formReagendar.setData({
                                    data: atual.data,
                                    hora_inicio: '',
                                    data_agenda: data,
                                });
                                setReagendando(atual);
                                setCarregandoLivres(true);
                                router.reload({
                                    ...VISITA,
                                    only: ['livresHorizonte'],
                                    onFinish: () => setCarregandoLivres(false),
                                });
                            }}
                            onCancelar={setCancelando}
                        />

                        <AvaliacaoDisponibilidade
                            hidden={secao !== 'disponibilidade'}
                            duracao={duracao}
                            faixas={faixas}
                            bloqueiosSemana={bloqueiosSemana}
                            dias={dias}
                            data={data}
                            formConfig={formConfig}
                            visita={VISITA}
                            propsConfig={PROPS_CONFIG}
                            onNovaFaixa={abrirFaixaNova}
                            onEditarFaixa={abrirFaixaEditar}
                            onRemoverFaixa={setExcluindoFaixa}
                            onRemoverBloqueioSemana={setExcluindoBloqueioSemana}
                        />

                        <AvaliacaoBloqueios
                            hidden={secao !== 'bloqueios'}
                            bloqueios={bloqueios}
                            onNovo={() => {
                                formBloqueio.clearErrors();
                                formBloqueio.setData({
                                    data,
                                    dia_inteiro: true,
                                    hora_inicio: '08:00',
                                    hora_fim: '12:00',
                                    motivo: '',
                                    data_agenda: data,
                                });
                                setBloqueioAberto(true);
                            }}
                            onRemover={setExcluindoBloqueio}
                        />
                    </div>
                </div>
            </div>

            <AvaliacaoDialogos
                data={data}
                dataMin={dataMin}
                dataMax={dataMax}
                duracao={duracao}
                dias={dias}
                bloqueiosSemana={bloqueiosSemana}
                alunos={alunos}
                livresDaData={livresDaData}
                carregandoLivres={carregandoLivres}
                visita={VISITA}
                propsBloqueio={PROPS_BLOQUEIO}
                propsBloqueioSemana={PROPS_BLOQUEIO_SEMANA}
                propsAgenda={PROPS_AGENDA}
                faixaDialogo={faixaDialogo}
                bloqueioAberto={bloqueioAberto}
                marcando={marcando}
                reagendando={reagendando}
                cancelando={cancelando}
                excluindoFaixa={excluindoFaixa}
                excluindoBloqueio={excluindoBloqueio}
                excluindoBloqueioSemana={excluindoBloqueioSemana}
                confirmando={confirmando}
                formFaixa={formFaixa}
                formBloqueio={formBloqueio}
                formBloqueioSemana={formBloqueioSemana}
                formMarcar={formMarcar}
                formReagendar={formReagendar}
                onSalvarFaixa={salvarFaixa}
                onFecharFaixa={fecharFaixa}
                onFecharBloqueio={fecharBloqueio}
                onRemoverBloqueioSemana={setExcluindoBloqueioSemana}
                onFecharMarcar={fecharMarcar}
                onFecharReagendar={fecharReagendar}
                onConfirmarCancelamento={confirmarCancelamento}
                onConfirmarRemoverFaixa={confirmarRemoverFaixa}
                onConfirmarRemoverBloqueio={confirmarRemoverBloqueio}
                onConfirmarRemoverBloqueioSemana={confirmarRemoverBloqueioSemana}
                onFecharConfirmacao={fecharConfirmacao}
            />
        </>
    );
}

AvaliacaoFisica.layout = (page: ReactNode) => <AppLayout>{page}</AppLayout>;
