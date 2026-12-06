import { useEffect, useId, useRef, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { InputError } from '@/components/ui/input-error';
import { Label } from '@/components/ui/label';

type Props = {
    aberto: boolean;
    nome: string;
    dataInicio: string;
    dataTroca: string;
    erroInicio?: string;
    erroTroca?: string;
    processando: boolean;
    onInicio: (valor: string) => void;
    onTroca: (valor: string) => void;
    onSubmit: (event: FormEvent) => void;
    onFechar: () => void;
};

export function EditarAlunoDialog({
    aberto,
    nome,
    dataInicio,
    dataTroca,
    erroInicio,
    erroTroca,
    processando,
    onInicio,
    onTroca,
    onSubmit,
    onFechar,
}: Props) {
    const tituloId = useId();
    const painel = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!aberto) {
            return;
        }

        painel.current?.focus();
        const anterior = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const tecla = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onFechar();
            }
        };

        document.addEventListener('keydown', tecla);

        return () => {
            document.body.style.overflow = anterior;
            document.removeEventListener('keydown', tecla);
        };
    }, [aberto, onFechar]);

    if (!aberto) {
        return null;
    }

    return createPortal(
        <div className="fixed inset-0 z-[70] flex items-end justify-center p-4 sm:items-center">
            <button type="button" className="absolute inset-0 bg-foreground/40" aria-label="Fechar" onClick={onFechar} />
            <div
                ref={painel}
                role="dialog"
                aria-modal="true"
                aria-labelledby={tituloId}
                tabIndex={-1}
                className="relative z-[71] w-full max-w-lg rounded-xl border border-border bg-card p-6 shadow-lg outline-none"
            >
                <h2 id={tituloId} className="text-lg font-semibold text-foreground">
                    Editar dados do aluno
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">{nome}</p>
                <form onSubmit={onSubmit} className="mt-4 space-y-4">
                    <div>
                        <Label htmlFor="data_inicio">Data de início</Label>
                        <Input
                            id="data_inicio"
                            type="date"
                            value={dataInicio}
                            className="mt-1.5"
                            onChange={(event) => onInicio(event.target.value)}
                        />
                        <InputError message={erroInicio} />
                    </div>
                    <div>
                        <Label htmlFor="data_troca">Data de troca</Label>
                        <Input
                            id="data_troca"
                            type="date"
                            value={dataTroca}
                            className="mt-1.5"
                            onChange={(event) => onTroca(event.target.value)}
                        />
                        <InputError message={erroTroca} />
                    </div>
                    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                        <Button type="button" variant="outline" onClick={onFechar}>
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={processando}>
                            Salvar
                        </Button>
                    </div>
                </form>
            </div>
        </div>,
        document.body,
    );
}
