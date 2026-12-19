import { Head, router, usePage } from '@inertiajs/react';
import { useEffect, useState, type ReactNode } from 'react';
import { dataParaExibicao } from '@/components/avaliacao/tipos';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Input } from '@/components/ui/input';
import { InputError } from '@/components/ui/input-error';
import { Label } from '@/components/ui/label';
import AppLayout from '@/Layouts/AppLayout';

type Slot = {
    hora_inicio: string;
    hora_fim: string;
};

type Agendamento = {
    id: number;
    data: string;
    data_exibicao: string;
    hora_inicio: string;
    hora_fim: string;
};

type Props = {
    data: string;
    dataMin: string;
    dataMax: string;
    ativo: boolean;
    agendamento: Agendamento | null;
    slots: Slot[];
};

export default function AvaliacaoFisica({ data, dataMin, dataMax, ativo, agendamento, slots }: Props) {
    const erros = usePage().props.errors as Partial<Record<string, string>>;
    const [cancelando, setCancelando] = useState(false);
    const [cancelandoEnvio, setCancelandoEnvio] = useState(false);
    const [agendando, setAgendando] = useState<Slot | null>(null);
    const [enviando, setEnviando] = useState(false);
    const [dia, setDia] = useState(data);
    const [atualizando, setAtualizando] = useState(false);

    useEffect(() => {
        setDia(data);
    }, [data]);

    const visita = {
        preserveState: true,
        preserveScroll: true,
        async: true,
        only: ['data', 'slots', 'agendamento', 'flash', 'agendamentoAvaliacao'],
    };

    const trocarData = (proxima: string) => {
        if (!proxima || proxima === dia) {
            return;
        }

        setDia(proxima);
        setAtualizando(true);
        router.get('/alunos/avaliacao-fisica', { data: proxima }, {
            ...visita,
            replace: true,
            onFinish: () => setAtualizando(false),
        });
    };

    return (
        <>
            <Head title="Avaliação física" />
            <div className="mx-auto max-w-3xl space-y-6">
                <PageHeader title="Avaliação física" description="Escolha um horário livre para a sua avaliação." />

                <section className="rounded-xl border border-border bg-card p-4 shadow-sm md:p-6">
                    <h2 className="font-semibold text-foreground">Seu agendamento</h2>
                    {agendamento ? (
                        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-sm text-foreground">
                                {agendamento.data_exibicao} · {agendamento.hora_inicio}–{agendamento.hora_fim}
                            </p>
                            <Button type="button" variant="destructive" onClick={() => setCancelando(true)}>
                                Cancelar
                            </Button>
                        </div>
                    ) : (
                        <p className="mt-3 text-sm text-muted-foreground">Nenhuma avaliação agendada.</p>
                    )}
                    <InputError message={erros.agendamento} />
                </section>

                {!ativo ? (
                    <p className="rounded-lg border border-border bg-muted/40 px-4 py-3 text-sm text-foreground">
                        A avaliação só pode ser agendada com cadastro ativo.
                    </p>
                ) : null}

                {ativo && !agendamento ? (
                    <section className="rounded-xl border border-border bg-card p-4 shadow-sm md:p-6">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                            <div>
                                <h2 className="font-semibold text-foreground">Horários livres</h2>
                                <p className="text-xs text-muted-foreground">Só aparecem horários ainda disponíveis.</p>
                            </div>
                            <div>
                                <Label htmlFor="data-aluno">Dia</Label>
                                <Input
                                    id="data-aluno"
                                    type="date"
                                    min={dataMin}
                                    max={dataMax}
                                    className="mt-1.5"
                                    value={dia}
                                    onChange={(event) => trocarData(event.target.value)}
                                />
                            </div>
                        </div>

                        <InputError message={erros.hora_inicio} />
                        <InputError message={erros.data} />
                        <InputError message={erros.aluno_id} />

                        <div className={atualizando ? 'opacity-60' : undefined}>
                            {atualizando ? (
                                <p className="mt-4 text-sm text-muted-foreground">Atualizando horários...</p>
                            ) : null}
                            {slots.length === 0 ? (
                                <p className="mt-4 text-sm text-muted-foreground">Nenhum horário livre neste dia.</p>
                            ) : (
                                <ul className="mt-4 divide-y divide-border">
                                    {slots.map((slot) => (
                                        <li
                                            key={slot.hora_inicio}
                                            className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                                        >
                                            <p className="font-medium text-foreground">
                                                {slot.hora_inicio}–{slot.hora_fim}
                                            </p>
                                            <Button
                                                type="button"
                                                disabled={enviando || atualizando}
                                                onClick={() => setAgendando(slot)}
                                            >
                                                Agendar
                                            </Button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </section>
                ) : null}
            </div>

            <ConfirmDialog
                aberto={agendando !== null}
                titulo="Agendar avaliação"
                descricao={
                    agendando
                        ? `Agendar a avaliação física em ${dataParaExibicao(data)} · ${agendando.hora_inicio}–${agendando.hora_fim}?`
                        : ''
                }
                rotuloConfirmar="Agendar"
                rotuloProcessando="Agendando..."
                processando={enviando}
                onFechar={() => {
                    if (!enviando) {
                        setAgendando(null);
                    }
                }}
                onConfirmar={() => {
                    if (!agendando || enviando) {
                        return;
                    }

                    setEnviando(true);
                    router.post(
                        '/alunos/avaliacao-fisica/agendamentos',
                        { data, hora_inicio: agendando.hora_inicio },
                        {
                            ...visita,
                            onFinish: () => {
                                setEnviando(false);
                                setAgendando(null);
                            },
                        },
                    );
                }}
            />

            <ConfirmDialog
                aberto={cancelando}
                titulo="Cancelar avaliação"
                descricao="Cancelar o seu agendamento de avaliação física?"
                rotuloConfirmar="Cancelar avaliação"
                rotuloProcessando="Cancelando..."
                destrutivo
                processando={cancelandoEnvio}
                onFechar={() => {
                    if (!cancelandoEnvio) {
                        setCancelando(false);
                    }
                }}
                onConfirmar={() => {
                    if (!agendamento || cancelandoEnvio) {
                        return;
                    }
                    setCancelandoEnvio(true);
                    router.post(`/alunos/avaliacao-fisica/agendamentos/${agendamento.id}/cancelar`, {}, {
                        ...visita,
                        onFinish: () => {
                            setCancelandoEnvio(false);
                            setCancelando(false);
                        },
                    });
                }}
            />
        </>
    );
}

AvaliacaoFisica.layout = (page: ReactNode) => <AppLayout>{page}</AppLayout>;
