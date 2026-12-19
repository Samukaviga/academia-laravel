import { Plus } from 'lucide-react';
import type { FormEvent } from 'react';
import { AVISO_FAIXA_CURTA, faixaMenorQueDuracao, type BloqueioSemana, type DiaSemana, type Faixa } from '@/components/avaliacao/tipos';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { InputError } from '@/components/ui/input-error';
import { Label } from '@/components/ui/label';

type FormConfig = {
    data: { duracao_minutos: number; intervalo_minutos: number };
    errors: Partial<Record<'duracao_minutos' | 'intervalo_minutos', string>>;
    processing: boolean;
    setData: (campo: 'duracao_minutos' | 'intervalo_minutos', valor: number) => void;
    transform: (callback: (dados: { duracao_minutos: number; intervalo_minutos: number; data_agenda: string }) => object) => void;
    put: (url: string, opcoes: object) => void;
};

type Props = {
    hidden: boolean;
    duracao: number;
    faixas: Faixa[];
    bloqueiosSemana: BloqueioSemana[];
    dias: DiaSemana[];
    data: string;
    formConfig: FormConfig;
    visita: object;
    propsConfig: readonly string[];
    onNovaFaixa: () => void;
    onEditarFaixa: (faixa: Faixa) => void;
    onRemoverFaixa: (faixa: Faixa) => void;
    onRemoverBloqueioSemana: (bloqueio: BloqueioSemana) => void;
};

export function AvaliacaoDisponibilidade({
    hidden,
    duracao,
    faixas,
    bloqueiosSemana,
    dias,
    data,
    formConfig,
    visita,
    propsConfig,
    onNovaFaixa,
    onEditarFaixa,
    onRemoverFaixa,
    onRemoverBloqueioSemana,
}: Props) {
    const salvar = (event: FormEvent) => {
        event.preventDefault();
        formConfig.transform((dados) => ({ ...dados, data_agenda: data }));
        formConfig.put('/professor/avaliacao-fisica/config', {
            ...visita,
            only: [...propsConfig],
        });
    };

    return (
        <section role="tabpanel" id="painel-disponibilidade" aria-labelledby="secao-disponibilidade" hidden={hidden}>
            <header className="flex flex-col gap-3 border-b border-border bg-muted/50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between md:px-6">
                <div>
                    <h2 className="font-semibold text-foreground">Disponibilidade</h2>
                    <p className="text-xs text-muted-foreground">Duração, intervalo, faixas e bloqueios da semana.</p>
                </div>
                <Button type="button" onClick={onNovaFaixa}>
                    <Plus className="h-4 w-4" />
                    Nova faixa
                </Button>
            </header>

            <div className="space-y-6 p-4 md:p-6">
                <form onSubmit={salvar} className="grid gap-4 sm:grid-cols-2">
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

                {dias.map((diaSemana) => {
                    const doDia = faixas.filter((faixa) => faixa.dia_semana === diaSemana.id);
                    const bloqueiosDoDia = bloqueiosSemana.filter((bloqueio) => bloqueio.dia_semana === diaSemana.id);

                    return (
                        <div key={diaSemana.id}>
                            <h3 className="text-sm font-semibold text-foreground">{diaSemana.nome}</h3>
                            {doDia.length === 0 ? (
                                <p className="mt-1 text-sm text-muted-foreground">Nenhuma faixa neste dia.</p>
                            ) : (
                                <ul className="mt-2 divide-y divide-border rounded-lg border border-border">
                                    {doDia.map((faixa) => (
                                        <li
                                            key={faixa.id}
                                            className="flex flex-col gap-2 px-3 py-3 sm:flex-row sm:items-center sm:justify-between"
                                        >
                                            <div>
                                                <p className="text-sm text-foreground">
                                                    {faixa.hora_inicio}–{faixa.hora_fim}
                                                </p>
                                                {faixaMenorQueDuracao(faixa.hora_inicio, faixa.hora_fim, duracao) ? (
                                                    <p className="text-xs text-destructive">{AVISO_FAIXA_CURTA}</p>
                                                ) : null}
                                            </div>
                                            <div className="flex gap-2">
                                                <Button type="button" size="sm" variant="outline" onClick={() => onEditarFaixa(faixa)}>
                                                    Editar
                                                </Button>
                                                <Button type="button" size="sm" variant="destructive" onClick={() => onRemoverFaixa(faixa)}>
                                                    Remover
                                                </Button>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                            {bloqueiosDoDia.length > 0 ? (
                                <ul className="mt-2 divide-y divide-border rounded-lg border border-border">
                                    {bloqueiosDoDia.map((bloqueio) => (
                                        <li
                                            key={bloqueio.id}
                                            className="flex flex-col gap-2 px-3 py-3 sm:flex-row sm:items-center sm:justify-between"
                                        >
                                            <div>
                                                <p className="text-sm text-foreground">
                                                    Bloqueado {bloqueio.hora_inicio}–{bloqueio.hora_fim}
                                                </p>
                                                <p className="text-xs text-muted-foreground">{bloqueio.motivo}</p>
                                            </div>
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="destructive"
                                                onClick={() => onRemoverBloqueioSemana(bloqueio)}
                                            >
                                                Remover
                                            </Button>
                                        </li>
                                    ))}
                                </ul>
                            ) : null}
                        </div>
                    );
                })}
            </div>
        </section>
    );
}
