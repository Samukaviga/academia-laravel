import { AvaliacaoCalendario } from '@/components/avaliacao/AvaliacaoCalendario';
import { diaPorExtenso, type Agendamento, type Slot } from '@/components/avaliacao/tipos';
import { Button } from '@/components/ui/button';
import { InputError } from '@/components/ui/input-error';
import { cn } from '@/lib/utils';

const ROTULO_ESTADO: Record<Slot['estado'], string> = {
    disponivel: 'Disponível',
    ocupado: 'Ocupado',
    bloqueado: 'Bloqueado',
    encerrado: 'Encerrado',
};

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

type Props = {
    hidden: boolean;
    dia: string;
    data: string;
    dataMin: string;
    dataMax: string;
    datasComAgendamento: string[];
    slots: Slot[];
    atualizando: boolean;
    erroAgendamento?: string;
    onSelecionar: (data: string) => void;
    onMarcar: (slot: Slot) => void;
    onReagendar: (agendamento: Agendamento) => void;
    onCancelar: (agendamento: Agendamento) => void;
};

export function AvaliacaoAgenda({
    hidden,
    dia,
    data,
    dataMin,
    dataMax,
    datasComAgendamento,
    slots,
    atualizando,
    erroAgendamento,
    onSelecionar,
    onMarcar,
    onReagendar,
    onCancelar,
}: Props) {
    return (
        <section role="tabpanel" id="painel-agenda" aria-labelledby="secao-agenda" hidden={hidden}>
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
                        onSelecionar={onSelecionar}
                    />
                </div>

                <div className={cn('min-w-0 space-y-3 transition-opacity', atualizando && 'opacity-60')}>
                    <div>
                        <h3 className="font-semibold text-foreground">{diaPorExtenso(dia)}</h3>
                        <p className="text-xs text-muted-foreground">Horários do dia escolhido.</p>
                    </div>
                    <InputError message={erroAgendamento} />
                    {atualizando ? <p className="text-sm text-muted-foreground">Atualizando horários...</p> : null}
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
                                            {slot.agendamento
                                                ? `${slot.agendamento.hora_inicio}–${slot.agendamento.hora_fim}`
                                                : `${slot.hora_inicio}–${slot.hora_fim}`}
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
                                            <Button type="button" size="sm" disabled={atualizando} onClick={() => onMarcar(slot)}>
                                                Marcar
                                            </Button>
                                        ) : null}
                                        {slot.agendamento?.futuro ? (
                                            <>
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => {
                                                        if (slot.agendamento) {
                                                            onReagendar(slot.agendamento);
                                                        }
                                                    }}
                                                >
                                                    Reagendar
                                                </Button>
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="destructive"
                                                    onClick={() => {
                                                        if (slot.agendamento) {
                                                            onCancelar(slot.agendamento);
                                                        }
                                                    }}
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
    );
}
