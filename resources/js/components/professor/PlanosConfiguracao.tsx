import { router, useForm, usePage } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Input } from '@/components/ui/input';
import { InputError } from '@/components/ui/input-error';
import { Label } from '@/components/ui/label';

export type PlanoItem = {
    id: number;
    nome: string;
    padrao: boolean;
    alunos: number;
};

function rotuloAlunos(quantidade: number): string {
    return quantidade === 1 ? '1 aluno' : `${quantidade} alunos`;
}

export function PlanosConfiguracao({ planos }: { planos: PlanoItem[] }) {
    const incluir = useForm({ nome: '' });
    const editar = useForm({ nome: '' });
    const [editando, setEditando] = useState<number | null>(null);
    const [excluindo, setExcluindo] = useState<PlanoItem | null>(null);
    const erros = usePage().props.errors as Partial<Record<string, string>>;

    const abrirEdicao = (plano: PlanoItem) => {
        editar.clearErrors();
        editar.setData('nome', plano.nome);
        setEditando(plano.id);
    };

    const salvarEdicao = (event: FormEvent) => {
        event.preventDefault();
        if (editando === null) {
            return;
        }
        editar.put(`/professor/configuracoes/planos/${editando}`, {
            preserveScroll: true,
            onSuccess: () => setEditando(null),
        });
    };

    const incluirPlano = (event: FormEvent) => {
        event.preventDefault();
        incluir.post('/professor/configuracoes/planos', {
            preserveScroll: true,
            onSuccess: () => incluir.reset(),
        });
    };

    return (
        <section className="mt-6 space-y-4 rounded-xl border border-border bg-card p-6 shadow-sm">
            <div>
                <h2 className="text-base font-semibold text-foreground">Planos</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                    O plano padrão entra no cadastro de aluno novo. A troca de um aluno fica na ficha dele.
                </p>
            </div>

            <InputError message={erros.plano} />

            <ul className="divide-y divide-border">
                {planos.map((plano) => (
                    <li key={plano.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                        {editando === plano.id ? (
                            <form onSubmit={salvarEdicao} className="flex w-full flex-col gap-3 sm:flex-row sm:items-end">
                                <div className="min-w-0 flex-1">
                                    <Label htmlFor={`plano-${plano.id}`}>Nome</Label>
                                    <Input
                                        id={`plano-${plano.id}`}
                                        value={editar.data.nome}
                                        className="mt-1.5"
                                        maxLength={50}
                                        required
                                        onChange={(event) => editar.setData('nome', event.target.value)}
                                    />
                                    <InputError message={editar.errors.nome} />
                                </div>
                                <div className="flex gap-2">
                                    <Button type="button" variant="outline" onClick={() => setEditando(null)}>
                                        Cancelar
                                    </Button>
                                    <Button type="submit" disabled={editar.processing}>
                                        Salvar
                                    </Button>
                                </div>
                            </form>
                        ) : (
                            <>
                                <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <p className="font-medium text-foreground">{plano.nome}</p>
                                        {plano.padrao ? (
                                            <span className="inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                                                Padrão
                                            </span>
                                        ) : null}
                                    </div>
                                    <p className="text-xs text-muted-foreground">{rotuloAlunos(plano.alunos)}</p>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    <Button type="button" size="sm" variant="outline" onClick={() => abrirEdicao(plano)}>
                                        Editar
                                    </Button>
                                    {plano.padrao ? null : (
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            onClick={() => router.put(`/professor/configuracoes/planos/${plano.id}/padrao`, {}, { preserveScroll: true })}
                                        >
                                            Tornar padrão
                                        </Button>
                                    )}
                                    <Button type="button" size="sm" variant="destructive" onClick={() => setExcluindo(plano)}>
                                        Excluir
                                    </Button>
                                </div>
                            </>
                        )}
                    </li>
                ))}
            </ul>

            <form onSubmit={incluirPlano} className="space-y-2 border-t border-border pt-4">
                <Label htmlFor="novo_plano">Novo plano</Label>
                <div className="flex flex-col gap-2 sm:flex-row">
                    <Input
                        id="novo_plano"
                        value={incluir.data.nome}
                        className="sm:max-w-xs"
                        maxLength={50}
                        required
                        onChange={(event) => incluir.setData('nome', event.target.value)}
                    />
                    <Button type="submit" disabled={incluir.processing}>
                        Incluir
                    </Button>
                </div>
                <InputError message={incluir.errors.nome} />
            </form>

            <ConfirmDialog
                aberto={excluindo !== null}
                titulo="Excluir plano"
                descricao={excluindo ? `Excluir o plano ${excluindo.nome}?` : ''}
                rotuloConfirmar="Excluir"
                destrutivo
                onFechar={() => setExcluindo(null)}
                onConfirmar={() => {
                    if (excluindo === null) {
                        return;
                    }
                    router.delete(`/professor/configuracoes/planos/${excluindo.id}`, {
                        preserveScroll: true,
                        onFinish: () => setExcluindo(null),
                    });
                }}
            />
        </section>
    );
}
