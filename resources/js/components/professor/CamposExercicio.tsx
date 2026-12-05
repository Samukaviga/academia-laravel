import { router } from '@inertiajs/react';
import { InputError } from '@/components/InputError';
import { Label } from '@/components/ui/label';
import { agrupamentosTreino, selectClass } from '@/components/professor/agrupamentos';

export type ExercicioOpcao = {
    id: number;
    nome: string;
};

type Props = {
    agrupamento: string;
    exercicio: string;
    exercicios: ExercicioOpcao[];
    erroAgrupamento?: string;
    erroExercicio?: string;
    onAgrupamento: (valor: string) => void;
    onExercicio: (valor: string) => void;
};

export function CamposExercicio({
    agrupamento,
    exercicio,
    exercicios,
    erroAgrupamento,
    erroExercicio,
    onAgrupamento,
    onExercicio,
}: Props) {
    const escolherAgrupamento = (valor: string) => {
        onAgrupamento(valor);
        onExercicio('');
        const url = window.location.pathname;
        router.get(
            url,
            valor ? { agrupamento: valor } : {},
            {
                only: ['exercicios'],
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    return (
        <>
            <div>
                <Label htmlFor="agrupamento">Agrupamento</Label>
                <select
                    id="agrupamento"
                    name="agrupamento"
                    value={agrupamento}
                    onChange={(event) => escolherAgrupamento(event.target.value)}
                    className={selectClass}
                >
                    <option value="">Agrupamento</option>
                    {agrupamentosTreino.map((item) => (
                        <option key={item.value} value={item.value}>
                            {item.label}
                        </option>
                    ))}
                </select>
                <InputError message={erroAgrupamento} />
            </div>
            <div>
                <Label htmlFor="exercicio">Exercício</Label>
                <select
                    id="exercicio"
                    name="exercicio"
                    value={exercicio}
                    onChange={(event) => onExercicio(event.target.value)}
                    className={selectClass}
                >
                    <option value="">Selecione o exercício</option>
                    {exercicios.map((item) => (
                        <option key={item.id} value={item.id}>
                            {item.nome}
                        </option>
                    ))}
                </select>
                <InputError message={erroExercicio} />
            </div>
        </>
    );
}
