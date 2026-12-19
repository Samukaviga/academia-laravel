import { useEffect, useId, useRef, type FormEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '@/components/ui/button';

type Props = {
    aberto: boolean;
    titulo: string;
    rotuloConfirmar: string;
    processando: boolean;
    onSubmit: (event: FormEvent) => void;
    onFechar: () => void;
    children: ReactNode;
};

export function AvaliacaoDialog({ aberto, titulo, rotuloConfirmar, processando, onSubmit, onFechar, children }: Props) {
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
                <form onSubmit={onSubmit} className="mt-4 space-y-4">
                    {children}
                    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                        <Button type="button" variant="outline" onClick={onFechar}>
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={processando}>
                            {rotuloConfirmar}
                        </Button>
                    </div>
                </form>
            </div>
        </div>,
        document.body,
    );
}
