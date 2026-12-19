import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type Props = {
    selecionada: string;
    dataMin: string;
    dataMax: string;
    datasComAgendamento: string[];
    desabilitado?: boolean;
    onSelecionar: (data: string) => void;
};

const DIAS_SEMANA = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

function partes(valor: string): { ano: number; mes: number; dia: number } {
    const [ano, mes, dia] = valor.split('-').map(Number);

    return { ano, mes, dia };
}

function paraIso(ano: number, mes: number, dia: number): string {
    return `${ano}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
}

function inicioMes(valor: string): { ano: number; mes: number } {
    const { ano, mes } = partes(valor);

    return { ano, mes };
}

function deslocarMes(ano: number, mes: number, passo: number): { ano: number; mes: number } {
    const data = new Date(ano, mes - 1 + passo, 1);

    return { ano: data.getFullYear(), mes: data.getMonth() + 1 };
}

function compararMes(a: { ano: number; mes: number }, b: { ano: number; mes: number }): number {
    return a.ano === b.ano ? a.mes - b.mes : a.ano - b.ano;
}

function rotuloMes(ano: number, mes: number): string {
    const texto = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(new Date(ano, mes - 1, 1));

    return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function celulasDoMes(ano: number, mes: number): (string | null)[] {
    const primeiro = new Date(ano, mes - 1, 1);
    const deslocamento = (primeiro.getDay() + 6) % 7;
    const ultimoDia = new Date(ano, mes, 0).getDate();
    const celulas: (string | null)[] = [];

    for (let i = 0; i < deslocamento; i += 1) {
        celulas.push(null);
    }

    for (let dia = 1; dia <= ultimoDia; dia += 1) {
        celulas.push(paraIso(ano, mes, dia));
    }

    while (celulas.length % 7 !== 0) {
        celulas.push(null);
    }

    return celulas;
}

export function AvaliacaoCalendario({
    selecionada,
    dataMin,
    dataMax,
    datasComAgendamento,
    desabilitado = false,
    onSelecionar,
}: Props) {
    const [visivel, setVisivel] = useState(() => inicioMes(selecionada));
    const marcadas = useMemo(() => new Set(datasComAgendamento), [datasComAgendamento]);
    const mesMin = inicioMes(dataMin);
    const mesMax = inicioMes(dataMax);
    const podeVoltar = compararMes(visivel, mesMin) > 0;
    const podeAvancar = compararMes(visivel, mesMax) < 0;
    const celulas = celulasDoMes(visivel.ano, visivel.mes);

    useEffect(() => {
        setVisivel(inicioMes(selecionada));
    }, [selecionada]);

    return (
        <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
            <div className="mb-3 flex items-center justify-between gap-2">
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    disabled={!podeVoltar || desabilitado}
                    aria-label="Mês anterior"
                    onClick={() => setVisivel((atual) => deslocarMes(atual.ano, atual.mes, -1))}
                >
                    <ChevronLeft className="h-4 w-4" />
                </Button>
                <p className="text-sm font-semibold text-foreground">{rotuloMes(visivel.ano, visivel.mes)}</p>
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    disabled={!podeAvancar || desabilitado}
                    aria-label="Próximo mês"
                    onClick={() => setVisivel((atual) => deslocarMes(atual.ano, atual.mes, 1))}
                >
                    <ChevronRight className="h-4 w-4" />
                </Button>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-muted-foreground">
                {DIAS_SEMANA.map((dia) => (
                    <span key={dia} className="py-1">
                        {dia}
                    </span>
                ))}
            </div>

            <div className="mt-1 grid grid-cols-7 gap-1">
                {celulas.map((data, indice) => {
                    if (!data) {
                        return <span key={`vazio-${indice}`} />;
                    }

                    const foraDoHorizonte = data < dataMin || data > dataMax;
                    const escolhida = data === selecionada;
                    const temAgendamento = marcadas.has(data);
                    const { dia } = partes(data);

                    return (
                        <button
                            key={data}
                            type="button"
                            disabled={foraDoHorizonte || desabilitado}
                            aria-pressed={escolhida}
                            aria-label={
                                temAgendamento
                                    ? `${dia}, com avaliação agendada`
                                    : String(dia)
                            }
                            onClick={() => onSelecionar(data)}
                            className={cn(
                                'relative flex h-9 items-center justify-center rounded-md text-sm transition-colors',
                                escolhida
                                    ? 'bg-primary font-semibold text-primary-foreground'
                                    : 'text-foreground hover:bg-accent hover:text-accent-foreground',
                                foraDoHorizonte && 'pointer-events-none text-muted-foreground/40 hover:bg-transparent',
                            )}
                        >
                            {dia}
                            {temAgendamento ? (
                                <span
                                    className={cn(
                                        'absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full',
                                        escolhida ? 'bg-primary-foreground' : 'bg-primary',
                                    )}
                                />
                            ) : null}
                        </button>
                    );
                })}
            </div>

            <p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                Dia com avaliação agendada
            </p>
        </div>
    );
}
