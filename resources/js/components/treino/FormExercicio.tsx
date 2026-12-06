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
    obs: string;
    exercicios: ExercicioOpcao[];
    erroAgrupamento?: string;
    erroExercicio?: string;
    erroSerie?: string;
    processing: boolean;
    onAgrupamento: (valor: string) => void;
    onExercicio: (valor: string) => void;
    onSerie: (valor: string) => void;
    onObs: (valor: string) => void;
    onSubmit: (event: FormEvent) => void;
};

export function FormExercicio({
    agrupamento,
    exercicio,
    serie,
    obs,
    exercicios,
    erroAgrupamento,
    erroExercicio,
    erroSerie,
    processing,
    onAgrupamento,
    onExercicio,
    onSerie,
    onObs,
    onSubmit,
}: Props) {
    return (
        <form onSubmit={onSubmit} className="space-y-4 rounded-xl border border-border bg-card p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-foreground">Adicionar exercício</h2>
            <div className="grid gap-4 sm:grid-cols-2">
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
                    <Label htmlFor="obs">OBS</Label>
                    <Input id="obs" value={obs} maxLength={50} className="mt-1" onChange={(event) => onObs(event.target.value)} />
                </div>
            </div>
            <Button type="submit" disabled={processing}>
                Adicionar
            </Button>
        </form>
    );
}
