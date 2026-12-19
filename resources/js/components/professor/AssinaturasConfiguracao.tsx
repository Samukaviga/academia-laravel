import { router, useForm, usePage } from '@inertiajs/react';
import { Plus, Ticket } from 'lucide-react';
import { useCallback, useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Input } from '@/components/ui/input';
import { InputError } from '@/components/ui/input-error';
import { Label } from '@/components/ui/label';

export type AssinaturaItem = {
    id: number;
    nome: string;
    alunos: number;
};

type Dialogo = { tipo: 'criar' } | { tipo: 'editar'; assinatura: AssinaturaItem };

function rotuloAlunos(quantidade: number): string {
    return quantidade === 1 ? '1 aluno' : `${quantidade} alunos`;
}

function AssinaturaDialog({
    aberto,
    titulo,
    rotuloConfirmar,
    nome,
    erro,
    processando,
    onNome,
    onSubmit,
    onFechar,
}: {
    aberto: boolean;
    titulo: string;
    rotuloConfirmar: string;
    nome: string;
    erro?: string;
    processando: boolean;
    onNome: (valor: string) => void;
    onSubmit: (event: FormEvent) => void;
    onFechar: () => void;
}) {
    const tituloId = useId();
    const campo = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (!aberto) {
            return;
        }

        campo.current?.focus();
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
                role="dialog"
                aria-modal="true"
                aria-labelledby={tituloId}
                className="relative z-[71] w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-lg outline-none"
            >
                <h2 id={tituloId} className="text-lg font-semibold text-foreground">
                    {titulo}
                </h2>
                <form onSubmit={onSubmit} className="mt-4 space-y-4">
                    <div>
                        <Label htmlFor="assinatura-nome">Nome</Label>
                        <Input
                            ref={campo}
                            id="assinatura-nome"
                            value={nome}
                            maxLength={50}
                            className="mt-1.5"
                            required
                            onChange={(event) => onNome(event.target.value)}
                        />
                        <InputError message={erro} />
                    </div>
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

export function AssinaturasConfiguracao({ assinaturas }: { assinaturas: AssinaturaItem[] }) {
    const form = useForm({ nome: '' });
    const [dialogo, setDialogo] = useState<Dialogo | null>(null);
    const [excluindo, setExcluindo] = useState<AssinaturaItem | null>(null);
    const erros = usePage().props.errors as Partial<Record<string, string>>;

    const abrirCriar = () => {
        form.clearErrors();
        form.setData('nome', '');
        setDialogo({ tipo: 'criar' });
    };

    const abrirEditar = (assinatura: AssinaturaItem) => {
        form.clearErrors();
        form.setData('nome', assinatura.nome);
        setDialogo({ tipo: 'editar', assinatura });
    };

    const fecharDialogo = useCallback(() => setDialogo(null), []);

    const salvar = (event: FormEvent) => {
        event.preventDefault();
        if (dialogo === null) {
            return;
        }

        const opcoes = {
            preserveScroll: true,
            onSuccess: () => {
                setDialogo(null);
                form.reset();
            },
        };

        if (dialogo.tipo === 'criar') {
            form.post('/professor/configuracoes/assinaturas', opcoes);
            return;
        }

        form.put(`/professor/configuracoes/assinaturas/${dialogo.assinatura.id}`, opcoes);
    };

    return (
        <>
            <header className="flex flex-col gap-3 border-b border-border bg-muted/50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between md:px-6">
                <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <Ticket className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                        <h2 className="font-semibold text-foreground">Assinaturas</h2>
                        <p className="text-xs text-muted-foreground">
                            Wellhub, TotalPass e as outras plataformas dos alunos assinantes. O aluno novo entra como Academia.
                        </p>
                    </div>
                </div>
                <Button type="button" className="shrink-0" onClick={abrirCriar}>
                    <Plus className="h-4 w-4" />
                    Nova assinatura
                </Button>
            </header>

            <div className="space-y-4 p-4 md:p-6">
                <InputError message={erros.assinatura} />

                <ul className="divide-y divide-border">
                    {assinaturas.map((assinatura) => (
                        <li key={assinatura.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="min-w-0">
                                <p className="font-medium text-foreground">{assinatura.nome}</p>
                                <p className="text-xs text-muted-foreground">{rotuloAlunos(assinatura.alunos)}</p>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <Button type="button" size="sm" variant="outline" onClick={() => abrirEditar(assinatura)}>
                                    Editar
                                </Button>
                                <Button type="button" size="sm" variant="destructive" onClick={() => setExcluindo(assinatura)}>
                                    Excluir
                                </Button>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>

            <AssinaturaDialog
                aberto={dialogo !== null}
                titulo={dialogo?.tipo === 'editar' ? 'Editar assinatura' : 'Nova assinatura'}
                rotuloConfirmar={dialogo?.tipo === 'editar' ? 'Salvar' : 'Incluir'}
                nome={form.data.nome}
                erro={form.errors.nome}
                processando={form.processing}
                onNome={(valor) => form.setData('nome', valor)}
                onSubmit={salvar}
                onFechar={fecharDialogo}
            />

            <ConfirmDialog
                aberto={excluindo !== null}
                titulo="Excluir assinatura"
                descricao={excluindo ? `Excluir a assinatura ${excluindo.nome}?` : ''}
                rotuloConfirmar="Excluir"
                destrutivo
                onFechar={() => setExcluindo(null)}
                onConfirmar={() => {
                    if (excluindo === null) {
                        return;
                    }
                    router.delete(`/professor/configuracoes/assinaturas/${excluindo.id}`, {
                        preserveScroll: true,
                        onFinish: () => setExcluindo(null),
                    });
                }}
            />
        </>
    );
}
