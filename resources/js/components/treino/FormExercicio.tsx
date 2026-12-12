import type { FormEvent } from 'react';
import { CamposExercicio, type ExercicioOpcao } from '@/components/professor/CamposExercicio';
import { InputError } from '@/components/ui/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Props = {
    agrupamento: string;
    exercicio: string;
    serie: string;
    repeticao: string;
    obs: string;
    exercicios: ExercicioOpcao[];
    erroAgrupamento?: string;
    erroExercicio?: string;
    erroSerie?: string;
    erroRepeticao?: string;
    processing: boolean;
    embutido?: boolean;
    onAgrupamento: (valor: string) => void;
    onExercicio: (valor: string) => void;
    onSerie: (valor: string) => void;
    onRepeticao: (valor: string) => void;
    onObs: (valor: string) => void;
    onSubmit: (event: FormEvent) => void;
    onCancelar?: () => void;
};

export function FormExercicio({
    agrupamento,
    exercicio,
    serie,
    repeticao,
    obs,
    exercicios,
    erroAgrupamento,
    erroExercicio,
    erroSerie,
    erroRepeticao,
    processing,
    embutido = false,
    onAgrupamento,
    onExercicio,
    onSerie,
    onRepeticao,
    onObs,
    onSubmit,
    onCancelar,
}: Props) {
    return (
        <form onSubmit={onSubmit} className={embutido ? 'space-y-4' : 'space-y-4 rounded-xl border border-border bg-card p-6 shadow-sm'}>
            {embutido ? null : <h2 className="text-lg font-semibold text-foreground">Adicionar exercício</h2>}
            <div className={embutido ? 'grid gap-4 md:grid-cols-2' : 'grid gap-4 sm:grid-cols-2'}>
                <CamposExercicio
                    agrupamento={agrupamento}
                    exercicio={exercicio}
                    exercicios={exercicios}
                    erroAgrupamento={erroAgrupamento}
                    erroExercicio={erroExercicio}
                    onAgrupamento={onAgrupamento}
                    onExercicio={onExercicio}
                />
                <div>
                    <Label htmlFor="serie">Série</Label>
                    <Input id="serie" value={serie} maxLength={50} className="mt-1" onChange={(event) => onSerie(event.target.value)} />
                    <InputError message={erroSerie} />
                </div>
                <div>
                    <Label htmlFor="repeticao">Repetição</Label>
                    <Input
                        id="repeticao"
                        value={repeticao}
                        maxLength={50}
                        className="mt-1"
                        onChange={(event) => onRepeticao(event.target.value)}
                    />
                    <InputError message={erroRepeticao} />
                </div>
                <div>
                    <Label htmlFor="obs">OBS</Label>
                    <Input id="obs" value={obs} maxLength={50} className="mt-1" onChange={(event) => onObs(event.target.value)} />
                </div>
            </div>
            <div className={embutido ? 'flex flex-col-reverse gap-2 sm:flex-row sm:justify-end' : undefined}>
                {onCancelar ? (
                    <Button type="button" variant="outline" className={embutido ? 'w-full sm:w-auto' : undefined} onClick={onCancelar}>
                        Cancelar
                    </Button>
                ) : null}
                <Button type="submit" className={embutido ? 'w-full sm:w-auto' : undefined} disabled={processing}>
                    Adicionar
                </Button>
            </div>
        </form>
    );
}
