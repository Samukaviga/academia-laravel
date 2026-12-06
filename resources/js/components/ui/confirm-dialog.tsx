import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '@/components/ui/button';

type Props = {
    aberto: boolean;
    titulo: string;
    descricao: string;
    rotuloConfirmar: string;
    destrutivo?: boolean;
    onConfirmar: () => void;
    onFechar: () => void;
};

export function ConfirmDialog({ aberto, titulo, descricao, rotuloConfirmar, destrutivo = false, onConfirmar, onFechar }: Props) {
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
                className="relative z-[71] w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-lg outline-none"
            >
                <h2 id={tituloId} className="text-lg font-semibold text-foreground">
                    {titulo}
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">{descricao}</p>
                <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    <Button type="button" variant="outline" onClick={onFechar}>
                        Cancelar
                    </Button>
                    <Button type="button" variant={destrutivo ? 'destructive' : 'default'} onClick={onConfirmar}>
                        {rotuloConfirmar}
                    </Button>
                </div>
            </div>
        </div>,
        document.body,
    );
}
