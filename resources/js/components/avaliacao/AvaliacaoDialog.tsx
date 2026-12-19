import { LoaderCircle } from 'lucide-react';
import { useEffect, useId, useRef, type FormEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '@/components/ui/button';

type Props = {
    aberto: boolean;
    titulo: string;
    rotuloConfirmar: string;
    rotuloProcessando?: string;
    processando: boolean;
    onSubmit: (event: FormEvent) => void;
    onFechar: () => void;
    children: ReactNode;
};

export function AvaliacaoDialog({
    aberto,
    titulo,
    rotuloConfirmar,
    rotuloProcessando = 'Salvando...',
    processando,
    onSubmit,
    onFechar,
    children,
}: Props) {
    const tituloId = useId();
    const painel = useRef<HTMLDivElement>(null);

    const fechar = () => {
        if (processando) {
            return;
        }

        onFechar();
    };

    useEffect(() => {
        if (!aberto) {
            return;
        }

        painel.current?.focus();
        const anterior = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const tecla = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                fechar();
            }
        };

        document.addEventListener('keydown', tecla);

        return () => {
            document.body.style.overflow = anterior;
            document.removeEventListener('keydown', tecla);
        };
    }, [aberto, processando, onFechar]);

    if (!aberto) {
        return null;
    }

    return createPortal(
        <div className="fixed inset-0 z-[70] flex items-end justify-center p-4 sm:items-center">
            <button type="button" className="absolute inset-0 bg-foreground/40" aria-label="Fechar" onClick={fechar} />
            <div
                ref={painel}
                role="dialog"
                aria-modal="true"
                aria-labelledby={tituloId}
                aria-busy={processando}
                tabIndex={-1}
                className="relative z-[71] w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-lg outline-none"
            >
                <h2 id={tituloId} className="text-lg font-semibold text-foreground">
                    {titulo}
                </h2>
                <form onSubmit={onSubmit} className="mt-4 space-y-4">
                    <fieldset disabled={processando} className="min-w-0 space-y-4 border-0 p-0">
                        {children}
                    </fieldset>
                    {processando ? (
                        <p className="flex items-center gap-2 text-sm text-muted-foreground" role="status">
                            <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
                            {rotuloProcessando}
                        </p>
                    ) : null}
                    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                        <Button type="button" variant="outline" onClick={fechar} disabled={processando}>
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={processando}>
                            {processando ? (
                                <>
                                    <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
                                    {rotuloProcessando}
                                </>
                            ) : (
                                rotuloConfirmar
                            )}
                        </Button>
                    </div>
                </form>
            </div>
        </div>,
        document.body,
    );
}
