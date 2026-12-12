import { useForm, usePage } from '@inertiajs/react';
import { useEffect, useId, useRef, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { InputError } from '@/components/ui/input-error';
import { Label } from '@/components/ui/label';

type Props = {
    nome: string;
    serie: string;
    repeticao: string;
    obs: string;
    action: string;
    onFechar: () => void;
};

export function EditarDadosTreinoDialog({ nome, serie, repeticao, obs, action, onFechar }: Props) {
    const tituloId = useId();
    const painel = useRef<HTMLDivElement>(null);
    const fechar = useRef(onFechar);
    fechar.current = onFechar;
    const errosPagina = usePage().props.errors as Partial<Record<'serie' | 'repeticao' | 'obs', string>>;
    const form = useForm({
        serie,
        repeticao,
        obs,
    });

    useEffect(() => {
        painel.current?.focus();
        const anterior = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const tecla = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                fechar.current();
            }
        };

        document.addEventListener('keydown', tecla);

        return () => {
            document.body.style.overflow = anterior;
            document.removeEventListener('keydown', tecla);
        };
    }, []);

    const salvar = (event: FormEvent) => {
        event.preventDefault();
        form.post(action, {
            preserveScroll: true,
            onSuccess: () => fechar.current(),
        });
    };

    return createPortal(
        <div className="fixed inset-0 z-[70] flex items-end justify-center p-3 sm:items-center sm:p-4">
            <button type="button" className="absolute inset-0 bg-foreground/40" aria-label="Fechar" onClick={() => fechar.current()} />
            <div
                ref={painel}
                role="dialog"
                aria-modal="true"
                aria-labelledby={tituloId}
                tabIndex={-1}
                className="relative z-[71] max-h-[calc(100dvh-1.5rem)] w-full max-w-md overflow-y-auto rounded-xl border border-border bg-card p-4 shadow-lg outline-none sm:p-6"
            >
                <h2 id={tituloId} className="text-lg font-semibold text-foreground">
                    Editar {nome || 'exercício'}
                </h2>
                <form onSubmit={salvar} className="mt-4 space-y-4">
                    <p className="text-sm text-muted-foreground">Altera a série, a repetição e a observação deste exercício no treino.</p>
                    <div>
                        <Label htmlFor="serie-gif">Série</Label>
                        <Input
                            id="serie-gif"
                            value={form.data.serie}
                            maxLength={50}
                            className="mt-1.5"
                            onChange={(event) => form.setData('serie', event.target.value)}
                        />
                        <InputError message={form.errors.serie || errosPagina.serie} />
                    </div>
                    <div>
                        <Label htmlFor="repeticao-gif">Repetição</Label>
                        <Input
                            id="repeticao-gif"
                            value={form.data.repeticao}
                            maxLength={50}
                            className="mt-1.5"
                            onChange={(event) => form.setData('repeticao', event.target.value)}
                        />
                        <InputError message={form.errors.repeticao || errosPagina.repeticao} />
                    </div>
                    <div>
                        <Label htmlFor="obs-gif">OBS</Label>
                        <Input
                            id="obs-gif"
                            value={form.data.obs}
                            maxLength={50}
                            className="mt-1.5"
                            onChange={(event) => form.setData('obs', event.target.value)}
                        />
                        <InputError message={form.errors.obs || errosPagina.obs} />
                    </div>
                    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                        <Button type="button" variant="outline" className="w-full sm:w-auto" onClick={() => fechar.current()}>
                            Cancelar
                        </Button>
                        <Button type="submit" className="w-full sm:w-auto" disabled={form.processing || form.data.serie.trim() === ''}>
                            Salvar
                        </Button>
                    </div>
                </form>
            </div>
        </div>,
        document.body,
    );
}
