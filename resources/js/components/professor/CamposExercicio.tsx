import { router } from '@inertiajs/react';
import { agrupamentosTreino } from '@/constants/agrupamentos';
import { InputError } from '@/components/ui/input-error';
import { Label } from '@/components/ui/label';
import { SearchSelect } from '@/components/ui/search-select';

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
                <SearchSelect
                    id="agrupamento"
                    value={agrupamento}
                    placeholder="Agrupamento"
                    buscaPlaceholder="Buscar agrupamento"
                    opcoes={agrupamentosTreino}
                    onChange={escolherAgrupamento}
                />
                <InputError message={erroAgrupamento} />
            </div>
            <div>
                <Label htmlFor="exercicio">Exercício</Label>
                <SearchSelect
                    id="exercicio"
                    value={exercicio}
                    placeholder="Selecione o exercício"
                    buscaPlaceholder="Buscar exercício"
                    opcoes={exercicios.map((item) => ({ value: String(item.id), label: item.nome }))}
                    onChange={onExercicio}
                />
                <InputError message={erroExercicio} />
            </div>
        </>
    );
}
