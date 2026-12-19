import { Head, router, useForm, usePage } from '@inertiajs/react';
import { Ban, CalendarDays, Clock, Plus, type LucideIcon } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { AvaliacaoCalendario } from '@/components/avaliacao/AvaliacaoCalendario';
import { AvaliacaoDialog } from '@/components/avaliacao/AvaliacaoDialog';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Input } from '@/components/ui/input';
import { InputError } from '@/components/ui/input-error';
import { Label } from '@/components/ui/label';
import { SearchSelect } from '@/components/ui/search-select';
import { Select } from '@/components/ui/select';
import AppLayout from '@/Layouts/AppLayout';
import { cn } from '@/lib/utils';

type Faixa = {
    id: number;
    dia_semana: number;
    dia: string;
    hora_inicio: string;
    hora_fim: string;
};

type Agendamento = {
    id: number;
    aluno_id: number;
    aluno: string;
    data: string;
    data_exibicao: string;
    hora_inicio: string;
    hora_fim: string;
};

type Slot = {
    hora_inicio: string;
    hora_fim: string;
    estado: 'disponivel' | 'ocupado' | 'bloqueado' | 'encerrado';
    agendamento: Agendamento | null;
};

type Bloqueio = {
    id: number;
    data: string;
    data_exibicao: string;
    dia_inteiro: boolean;
    hora_inicio: string | null;
    hora_fim: string | null;
    motivo: string;
};

type Livre = {
    data: string;
    hora_inicio: string;
    hora_fim: string;
};

type Props = {
    data: string;
    dataMin: string;
    dataMax: string;
    duracao: number;
    intervalo: number;
    faixas: Faixa[];
    dias: { id: number; nome: string }[];
    slots: Slot[];
    bloqueios: Bloqueio[];
    alunos: { id: number; nome: string }[];
    livresHorizonte: Livre[];
    datasComAgendamento: string[];
};

type Secao = 'agenda' | 'disponibilidade' | 'bloqueios';

const CHAVE_SECAO = 'professor.avaliacao.secao';

const VISITA = {
    preserveState: true,
    preserveScroll: true,
    async: true,
} as const;

const PROPS_AGENDA = ['data', 'slots', 'livresHorizonte', 'datasComAgendamento', 'flash'] as const;
const PROPS_FAIXA = ['faixas', 'slots', 'livresHorizonte', 'flash'] as const;
const PROPS_BLOQUEIO = ['bloqueios', 'slots', 'livresHorizonte', 'flash'] as const;
const PROPS_CONFIG = ['duracao', 'intervalo', 'slots', 'livresHorizonte', 'flash'] as const;

const ROTULO_ESTADO: Record<Slot['estado'], string> = {
    disponivel: 'Disponível',
    ocupado: 'Ocupado',
    bloqueado: 'Bloqueado',
    encerrado: 'Encerrado',
};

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

    if (erros.motivo || erros.dia_inteiro) {
        return 'bloqueios';
    }

    if (erros.duracao_minutos || erros.intervalo_minutos || erros.dia_semana) {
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

function classeEstado(estado: Slot['estado']): string {
    if (estado === 'disponivel') {
        return 'border-success/20 bg-success/10 text-success';
    }

    if (estado === 'ocupado') {
        return 'border-primary/20 bg-primary/10 text-primary';
    }

    if (estado === 'bloqueado') {
        return 'border-destructive/20 bg-destructive/10 text-destructive';
    }

    return 'border-border bg-muted text-muted-foreground';
}

function diaPorExtenso(valor: string): string {
    const [ano, mes, dia] = valor.split('-').map(Number);
    const texto = new Intl.DateTimeFormat('pt-BR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(new Date(ano, mes - 1, dia));

    return texto.charAt(0).toUpperCase() + texto.slice(1);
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
    alunos,
    livresHorizonte,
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
    const [dia, setDia] = useState(data);
    const [atualizando, setAtualizando] = useState(false);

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
        setFaixaDialogo(faixa);
    };

    const fecharFaixa = useCallback(() => setFaixaDialogo(null), []);
    const fecharBloqueio = useCallback(() => setBloqueioAberto(false), []);
    const fecharMarcar = useCallback(() => setMarcando(null), []);
    const fecharReagendar = useCallback(() => setReagendando(null), []);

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

    const abas: { id: Secao; label: string; detalhe: string; icon: LucideIcon }[] = [
        { id: 'agenda', label: 'Agenda', detalhe: 'Horários do dia', icon: CalendarDays },
        { id: 'disponibilidade', label: 'Disponibilidade', detalhe: 'Dias, faixas e duração', icon: Clock },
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
                        <section role="tabpanel" id="painel-agenda" aria-labelledby="secao-agenda" hidden={secao !== 'agenda'}>
                            <header className="border-b border-border bg-muted/50 px-4 py-3 md:px-6">
                                <h2 className="font-semibold text-foreground">Agenda</h2>
                                <p className="text-xs text-muted-foreground">Horários livres, ocupados e bloqueados do dia.</p>
                            </header>

                            <div className="grid gap-6 p-4 xl:grid-cols-[320px_minmax(0,1fr)] md:p-6">
                                <div className="max-w-sm xl:sticky xl:top-20 xl:max-w-none xl:self-start">
                                    <AvaliacaoCalendario
                                        selecionada={dia}
                                        dataMin={dataMin}
                                        dataMax={dataMax}
                                        datasComAgendamento={datasComAgendamento}
                                        desabilitado={atualizando}
                                        onSelecionar={trocarData}
                                    />
                                </div>

                                <div className={cn('min-w-0 space-y-3 transition-opacity', atualizando && 'opacity-60')}>
                                    <div>
                                        <h3 className="font-semibold text-foreground">{diaPorExtenso(dia)}</h3>
                                        <p className="text-xs text-muted-foreground">Horários do dia escolhido.</p>
                                    </div>
                                    <InputError message={errosPagina.agendamento} />
                                    {atualizando ? (
                                        <p className="text-sm text-muted-foreground">Atualizando horários...</p>
                                    ) : null}
                                    {slots.length === 0 ? (
                                        <p className="text-sm text-muted-foreground">Nenhum horário neste dia.</p>
                                    ) : (
                                        <ul className="divide-y divide-border">
                                            {slots.map((slot) => (
                                                <li
                                                    key={`${slot.hora_inicio}-${slot.hora_fim}`}
                                                    className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                                                >
                                                    <div className="min-w-0">
                                                        <p className="whitespace-nowrap font-medium text-foreground">
                                                            {slot.hora_inicio}–{slot.hora_fim}
                                                        </p>
                                                        {slot.agendamento ? (
                                                            <p className="text-sm text-muted-foreground">{slot.agendamento.aluno}</p>
                                                        ) : null}
                                                    </div>
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <span
                                                            className={cn(
                                                                'inline-flex rounded-full border px-2 py-0.5 text-xs font-medium',
                                                                classeEstado(slot.estado),
                                                            )}
                                                        >
                                                            {ROTULO_ESTADO[slot.estado]}
                                                        </span>
                                                        {slot.estado === 'disponivel' ? (
                                                            <Button
                                                                type="button"
                                                                size="sm"
                                                                disabled={atualizando}
                                                                onClick={() => {
                                                                    formMarcar.clearErrors();
                                                                    formMarcar.setData({
                                                                        aluno_id: '',
                                                                        data,
                                                                        hora_inicio: slot.hora_inicio,
                                                                        data_agenda: data,
                                                                    });
                                                                    setMarcando(slot);
                                                                }}
                                                            >
                                                                Marcar
                                                            </Button>
                                                        ) : null}
                                                        {slot.agendamento ? (
                                                            <>
                                                                <Button
                                                                    type="button"
                                                                    size="sm"
                                                                    variant="outline"
                                                                    onClick={() => {
                                                                        const atual = slot.agendamento;
                                                                        if (!atual) {
                                                                            return;
                                                                        }
                                                                        formReagendar.clearErrors();
                                                                        formReagendar.setData({
                                                                            data: atual.data,
                                                                            hora_inicio: '',
                                                                            data_agenda: data,
                                                                        });
                                                                        setReagendando(atual);
                                                                    }}
                                                                >
                                                                    Reagendar
                                                                </Button>
                                                                <Button
                                                                    type="button"
                                                                    size="sm"
                                                                    variant="destructive"
                                                                    onClick={() => setCancelando(slot.agendamento)}
                                                                >
                                                                    Cancelar
                                                                </Button>
                                                            </>
                                                        ) : null}
                                                    </div>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            </div>
                        </section>

                        <section
                            role="tabpanel"
                            id="painel-disponibilidade"
                            aria-labelledby="secao-disponibilidade"
                            hidden={secao !== 'disponibilidade'}
                        >
                            <header className="flex flex-col gap-3 border-b border-border bg-muted/50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between md:px-6">
                                <div>
                                    <h2 className="font-semibold text-foreground">Disponibilidade</h2>
                                    <p className="text-xs text-muted-foreground">Duração, intervalo e faixas da semana.</p>
                                </div>
                                <Button type="button" onClick={abrirFaixaNova}>
                                    <Plus className="h-4 w-4" />
                                    Nova faixa
                                </Button>
                            </header>

                            <div className="space-y-6 p-4 md:p-6">
                                <form
                                    onSubmit={(event) => {
                                        event.preventDefault();
                                        formConfig.transform((dados) => ({ ...dados, data_agenda: data }));
                                        formConfig.put('/professor/avaliacao-fisica/config', {
                                            ...VISITA,
                                            only: [...PROPS_CONFIG],
                                        });
                                    }}
                                    className="grid gap-4 sm:grid-cols-2"
                                >
                                    <div>
                                        <Label htmlFor="duracao_minutos">Duração de cada avaliação (min)</Label>
                                        <Input
                                            id="duracao_minutos"
                                            type="number"
                                            min={15}
                                            max={180}
                                            className="mt-1.5"
                                            value={formConfig.data.duracao_minutos}
                                            onChange={(event) => formConfig.setData('duracao_minutos', Number(event.target.value))}
                                            required
                                        />
                                        <p className="mt-1 text-xs text-muted-foreground">De 15 a 180. Sem gravação, 60.</p>
                                        <InputError message={formConfig.errors.duracao_minutos} />
                                    </div>
                                    <div>
                                        <Label htmlFor="intervalo_minutos">Intervalo entre atendimentos (min)</Label>
                                        <Input
                                            id="intervalo_minutos"
                                            type="number"
                                            min={0}
                                            max={60}
                                            className="mt-1.5"
                                            value={formConfig.data.intervalo_minutos}
                                            onChange={(event) => formConfig.setData('intervalo_minutos', Number(event.target.value))}
                                            required
                                        />
                                        <p className="mt-1 text-xs text-muted-foreground">De 0 a 60. Sem gravação, 0.</p>
                                        <InputError message={formConfig.errors.intervalo_minutos} />
                                    </div>
                                    <div className="sm:col-span-2">
                                        <Button type="submit" disabled={formConfig.processing}>
                                            {formConfig.processing ? 'Salvando...' : 'Salvar duração e intervalo'}
                                        </Button>
                                    </div>
                                </form>

                                {dias.map((dia) => {
                                    const doDia = faixas.filter((faixa) => faixa.dia_semana === dia.id);

                                    return (
                                        <div key={dia.id}>
                                            <h3 className="text-sm font-semibold text-foreground">{dia.nome}</h3>
                                            {doDia.length === 0 ? (
                                                <p className="mt-1 text-sm text-muted-foreground">Nenhuma faixa neste dia.</p>
                                            ) : (
                                                <ul className="mt-2 divide-y divide-border rounded-lg border border-border">
                                                    {doDia.map((faixa) => (
                                                        <li
                                                            key={faixa.id}
                                                            className="flex flex-col gap-2 px-3 py-3 sm:flex-row sm:items-center sm:justify-between"
                                                        >
                                                            <p className="text-sm text-foreground">
                                                                {faixa.hora_inicio}–{faixa.hora_fim}
                                                            </p>
                                                            <div className="flex gap-2">
                                                                <Button type="button" size="sm" variant="outline" onClick={() => abrirFaixaEditar(faixa)}>
                                                                    Editar
                                                                </Button>
                                                                <Button
                                                                    type="button"
                                                                    size="sm"
                                                                    variant="destructive"
                                                                    onClick={() => setExcluindoFaixa(faixa)}
                                                                >
                                                                    Remover
                                                                </Button>
                                                            </div>
                                                        </li>
                                                    ))}
                                                </ul>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </section>

                        <section role="tabpanel" id="painel-bloqueios" aria-labelledby="secao-bloqueios" hidden={secao !== 'bloqueios'}>
                            <header className="flex flex-col gap-3 border-b border-border bg-muted/50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between md:px-6">
                                <div>
                                    <h2 className="font-semibold text-foreground">Bloqueios</h2>
                                    <p className="text-xs text-muted-foreground">Datas e horários fechados para avaliação.</p>
                                </div>
                                <Button
                                    type="button"
                                    onClick={() => {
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
                                >
                                    <Plus className="h-4 w-4" />
                                    Novo bloqueio
                                </Button>
                            </header>

                            <div className="space-y-3 p-4 md:p-6">
                                {bloqueios.length === 0 ? (
                                    <p className="text-sm text-muted-foreground">Nenhum bloqueio a partir de hoje.</p>
                                ) : (
                                    <ul className="divide-y divide-border">
                                        {bloqueios.map((bloqueio) => (
                                            <li
                                                key={bloqueio.id}
                                                className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                                            >
                                                <div>
                                                    <p className="font-medium text-foreground">{bloqueio.data_exibicao}</p>
                                                    <p className="text-sm text-muted-foreground">
                                                        {bloqueio.dia_inteiro
                                                            ? 'Dia inteiro'
                                                            : `${bloqueio.hora_inicio}–${bloqueio.hora_fim}`}
                                                        {' · '}
                                                        {bloqueio.motivo}
                                                    </p>
                                                </div>
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="destructive"
                                                    onClick={() => setExcluindoBloqueio(bloqueio)}
                                                >
                                                    Remover
                                                </Button>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        </section>
                    </div>
                </div>
            </div>

            <AvaliacaoDialog
                aberto={faixaDialogo !== null}
                titulo={faixaDialogo === 'nova' ? 'Nova faixa' : 'Editar faixa'}
                rotuloConfirmar={faixaDialogo === 'nova' ? 'Incluir' : 'Salvar'}
                rotuloProcessando={faixaDialogo === 'nova' ? 'Incluindo...' : 'Salvando...'}
                processando={formFaixa.processing}
                onSubmit={salvarFaixa}
                onFechar={fecharFaixa}
            >
                <div>
                    <Label htmlFor="faixa-dia">Dia da semana</Label>
                    <Select
                        id="faixa-dia"
                        value={formFaixa.data.dia_semana}
                        onChange={(event) => formFaixa.setData('dia_semana', Number(event.target.value))}
                    >
                        {dias.map((dia) => (
                            <option key={dia.id} value={dia.id}>
                                {dia.nome}
                            </option>
                        ))}
                    </Select>
                    <InputError message={formFaixa.errors.dia_semana} />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <Label htmlFor="faixa-inicio">Início</Label>
                        <Input
                            id="faixa-inicio"
                            type="time"
                            className="mt-1.5"
                            value={formFaixa.data.hora_inicio}
                            onChange={(event) => formFaixa.setData('hora_inicio', event.target.value)}
                            required
                        />
                        <InputError message={formFaixa.errors.hora_inicio} />
                    </div>
                    <div>
                        <Label htmlFor="faixa-fim">Fim</Label>
                        <Input
                            id="faixa-fim"
                            type="time"
                            className="mt-1.5"
                            value={formFaixa.data.hora_fim}
                            onChange={(event) => formFaixa.setData('hora_fim', event.target.value)}
                            required
                        />
                        <InputError message={formFaixa.errors.hora_fim} />
                    </div>
                </div>
            </AvaliacaoDialog>

            <AvaliacaoDialog
                aberto={bloqueioAberto}
                titulo="Novo bloqueio"
                rotuloConfirmar="Incluir"
                processando={formBloqueio.processing}
                onSubmit={(event) => {
                    event.preventDefault();
                    formBloqueio.post('/professor/avaliacao-fisica/bloqueios', {
                        ...VISITA,
                        only: [...PROPS_BLOQUEIO],
                        onSuccess: () => setBloqueioAberto(false),
                    });
                }}
                onFechar={fecharBloqueio}
            >
                <div>
                    <Label htmlFor="bloqueio-data">Data</Label>
                    <Input
                        id="bloqueio-data"
                        type="date"
                        min={dataMin}
                        className="mt-1.5"
                        value={formBloqueio.data.data}
                        onChange={(event) => formBloqueio.setData('data', event.target.value)}
                        required
                    />
                    <InputError message={formBloqueio.errors.data} />
                </div>
                <label className="flex items-center gap-2 text-sm text-foreground">
                    <input
                        type="checkbox"
                        checked={formBloqueio.data.dia_inteiro}
                        onChange={(event) => formBloqueio.setData('dia_inteiro', event.target.checked)}
                    />
                    Dia inteiro
                </label>
                {formBloqueio.data.dia_inteiro ? null : (
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <Label htmlFor="bloqueio-inicio">Início</Label>
                            <Input
                                id="bloqueio-inicio"
                                type="time"
                                className="mt-1.5"
                                value={formBloqueio.data.hora_inicio}
                                onChange={(event) => formBloqueio.setData('hora_inicio', event.target.value)}
                                required
                            />
                            <InputError message={formBloqueio.errors.hora_inicio} />
                        </div>
                        <div>
                            <Label htmlFor="bloqueio-fim">Fim</Label>
                            <Input
                                id="bloqueio-fim"
                                type="time"
                                className="mt-1.5"
                                value={formBloqueio.data.hora_fim}
                                onChange={(event) => formBloqueio.setData('hora_fim', event.target.value)}
                                required
                            />
                            <InputError message={formBloqueio.errors.hora_fim} />
                        </div>
                    </div>
                )}
                <div>
                    <Label htmlFor="bloqueio-motivo">Motivo</Label>
                    <Input
                        id="bloqueio-motivo"
                        className="mt-1.5"
                        maxLength={120}
                        value={formBloqueio.data.motivo}
                        onChange={(event) => formBloqueio.setData('motivo', event.target.value)}
                    />
                    <InputError message={formBloqueio.errors.motivo} />
                </div>
            </AvaliacaoDialog>

            <AvaliacaoDialog
                aberto={marcando !== null}
                titulo="Marcar avaliação"
                rotuloConfirmar="Agendar"
                processando={formMarcar.processing}
                onSubmit={(event) => {
                    event.preventDefault();
                    formMarcar.post('/professor/avaliacao-fisica/agendamentos', {
                        ...VISITA,
                        only: [...PROPS_AGENDA],
                        onSuccess: () => setMarcando(null),
                    });
                }}
                onFechar={fecharMarcar}
            >
                <p className="text-sm text-muted-foreground">
                    {marcando ? `${data} · ${marcando.hora_inicio}–${marcando.hora_fim}` : ''}
                </p>
                <div>
                    <Label htmlFor="marcar-aluno">Aluno</Label>
                    <div className="mt-1.5">
                        <SearchSelect
                            id="marcar-aluno"
                            value={formMarcar.data.aluno_id}
                            placeholder="Escolha o aluno"
                            buscaPlaceholder="Buscar aluno"
                            opcoes={alunos.map((aluno) => ({ value: String(aluno.id), label: aluno.nome }))}
                            onChange={(valor) => formMarcar.setData('aluno_id', valor)}
                        />
                    </div>
                    <InputError message={formMarcar.errors.aluno_id} />
                    <InputError message={formMarcar.errors.hora_inicio} />
                    <InputError message={formMarcar.errors.data} />
                </div>
            </AvaliacaoDialog>

            <AvaliacaoDialog
                aberto={reagendando !== null}
                titulo="Reagendar avaliação"
                rotuloConfirmar="Reagendar"
                processando={formReagendar.processing}
                onSubmit={(event) => {
                    event.preventDefault();
                    if (!reagendando) {
                        return;
                    }
                    formReagendar.put(`/professor/avaliacao-fisica/agendamentos/${reagendando.id}/reagendar`, {
                        ...VISITA,
                        only: [...PROPS_AGENDA],
                        onSuccess: () => setReagendando(null),
                    });
                }}
                onFechar={fecharReagendar}
            >
                <p className="text-sm text-muted-foreground">{reagendando ? reagendando.aluno : ''}</p>
                <div>
                    <Label htmlFor="reagendar-data">Nova data</Label>
                    <Input
                        id="reagendar-data"
                        type="date"
                        min={dataMin}
                        max={dataMax}
                        className="mt-1.5"
                        value={formReagendar.data.data}
                        onChange={(event) => {
                            formReagendar.setData('data', event.target.value);
                            formReagendar.setData('hora_inicio', '');
                        }}
                        required
                    />
                    <InputError message={formReagendar.errors.data} />
                </div>
                <div>
                    <Label htmlFor="reagendar-hora">Horário livre</Label>
                    <Select
                        id="reagendar-hora"
                        value={formReagendar.data.hora_inicio}
                        onChange={(event) => formReagendar.setData('hora_inicio', event.target.value)}
                        required
                    >
                        <option value="">Escolha o horário</option>
                        {livresDaData.map((livre) => (
                            <option key={`${livre.data}-${livre.hora_inicio}`} value={livre.hora_inicio}>
                                {livre.hora_inicio}–{livre.hora_fim}
                            </option>
                        ))}
                    </Select>
                    <InputError message={formReagendar.errors.hora_inicio} />
                    <InputError message={formReagendar.errors.agendamento} />
                </div>
            </AvaliacaoDialog>

            <ConfirmDialog
                aberto={cancelando !== null}
                titulo="Cancelar avaliação"
                descricao={cancelando ? `Cancelar a avaliação de ${cancelando.aluno}?` : ''}
                rotuloConfirmar="Cancelar avaliação"
                destrutivo
                onFechar={() => setCancelando(null)}
                onConfirmar={() => {
                    if (!cancelando) {
                        return;
                    }
                    router.post(
                        `/professor/avaliacao-fisica/agendamentos/${cancelando.id}/cancelar`,
                        { data_agenda: data },
                        { ...VISITA, only: [...PROPS_AGENDA], onFinish: () => setCancelando(null) },
                    );
                }}
            />

            <ConfirmDialog
                aberto={excluindoFaixa !== null}
                titulo="Remover faixa"
                descricao={excluindoFaixa ? `Remover a faixa ${excluindoFaixa.hora_inicio}–${excluindoFaixa.hora_fim}?` : ''}
                rotuloConfirmar="Remover"
                destrutivo
                onFechar={() => setExcluindoFaixa(null)}
                onConfirmar={() => {
                    if (!excluindoFaixa) {
                        return;
                    }
                    router.delete(`/professor/avaliacao-fisica/faixas/${excluindoFaixa.id}`, {
                        data: { data_agenda: data },
                        ...VISITA,
                        only: [...PROPS_FAIXA],
                        onFinish: () => setExcluindoFaixa(null),
                    });
                }}
            />

            <ConfirmDialog
                aberto={excluindoBloqueio !== null}
                titulo="Remover bloqueio"
                descricao={excluindoBloqueio ? `Remover o bloqueio de ${excluindoBloqueio.data_exibicao}?` : ''}
                rotuloConfirmar="Remover"
                destrutivo
                onFechar={() => setExcluindoBloqueio(null)}
                onConfirmar={() => {
                    if (!excluindoBloqueio) {
                        return;
                    }
                    router.delete(`/professor/avaliacao-fisica/bloqueios/${excluindoBloqueio.id}`, {
                        data: { data_agenda: data },
                        ...VISITA,
                        only: [...PROPS_BLOQUEIO],
                        onFinish: () => setExcluindoBloqueio(null),
                    });
                }}
            />
        </>
    );
}

AvaliacaoFisica.layout = (page: ReactNode) => <AppLayout>{page}</AppLayout>;
