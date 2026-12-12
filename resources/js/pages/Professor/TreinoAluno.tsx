import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { GripVertical, ImageIcon, Layers, Pencil, Plus } from 'lucide-react';
import { useCallback, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import type { ExercicioOpcao } from '@/components/professor/CamposExercicio';
import { FormExercicio } from '@/components/treino/FormExercicio';
import type { ExercicioTreinoItem } from '@/components/treino/ListaExercicios';
import { useOrdemLista } from '@/components/treino/useOrdemLista';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Input } from '@/components/ui/input';
import { InputError } from '@/components/ui/input-error';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { niveis } from '@/constants/agrupamentos';
import AppLayout from '@/Layouts/AppLayout';
import { cn } from '@/lib/utils';

type Props = {
    tipo: string;
    alunoId: number;
    treinos: ExercicioTreinoItem[];
    exercicios: ExercicioOpcao[];
};

function rotuloQuantidade(total: number): string {
    return total === 1 ? '1 exercício' : `${total} exercícios`;
}

function FormEdicao({ item, onFechar }: { item: ExercicioTreinoItem; onFechar: () => void }) {
    const form = useForm({
        serie: item.serie ?? '',
        repeticao: item.repeticao ?? '',
        obs: item.obs ?? '',
        voltar: 'lista',
    });

    const salvar = (event: FormEvent) => {
        event.preventDefault();
        form.post(`/professor/aluno/editarDadosExercicio/${item.id}`, {
            preserveScroll: true,
            onSuccess: () => onFechar(),
        });
    };

    return (
        <Dialogo aberto titulo={`Editar ${item.nome || 'exercício'}`} estreito onFechar={onFechar}>
            <form onSubmit={salvar} className="space-y-4">
                <p className="text-sm text-muted-foreground">Altera a série, a repetição e a observação deste exercício no treino.</p>
                <div>
                    <Label htmlFor="serie-edicao">Série</Label>
                    <Input
                        id="serie-edicao"
                        value={form.data.serie}
                        maxLength={50}
                        className="mt-1.5"
                        onChange={(event) => form.setData('serie', event.target.value)}
                    />
                    <InputError message={form.errors.serie} />
                </div>
                <div>
                    <Label htmlFor="repeticao-edicao">Repetição</Label>
                    <Input
                        id="repeticao-edicao"
                        value={form.data.repeticao}
                        maxLength={50}
                        className="mt-1.5"
                        onChange={(event) => form.setData('repeticao', event.target.value)}
                    />
                    <InputError message={form.errors.repeticao} />
                </div>
                <div>
                    <Label htmlFor="obs-edicao">OBS</Label>
                    <Input
                        id="obs-edicao"
                        value={form.data.obs}
                        maxLength={50}
                        className="mt-1.5"
                        onChange={(event) => form.setData('obs', event.target.value)}
                    />
                    <InputError message={form.errors.obs} />
                </div>
                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    <Button type="button" variant="outline" className="w-full sm:w-auto" onClick={onFechar}>
                        Cancelar
                    </Button>
                    <Button type="submit" className="w-full sm:w-auto" disabled={form.processing || form.data.serie.trim() === ''}>
                        Salvar
                    </Button>
                </div>
            </form>
        </Dialogo>
    );
}

function Dialogo({
    aberto,
    titulo,
    onFechar,
    children,
    estreito = false,
}: {
    aberto: boolean;
    titulo: string;
    onFechar: () => void;
    children: ReactNode;
    estreito?: boolean;
}) {
    const tituloId = useId();
    const painel = useRef<HTMLDivElement>(null);
    const fechar = useRef(onFechar);
    fechar.current = onFechar;

    useEffect(() => {
        if (!aberto) {
            return;
        }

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
    }, [aberto]);

    if (!aberto) {
        return null;
    }

    return createPortal(
        <div className="fixed inset-0 z-[70] flex items-end justify-center p-3 sm:items-center sm:p-4">
            <button type="button" className="absolute inset-0 bg-foreground/40" aria-label="Fechar" onClick={onFechar} />
            <div
                ref={painel}
                role="dialog"
                aria-modal="true"
                aria-labelledby={tituloId}
                tabIndex={-1}
                className={cn(
                    'relative z-[71] max-h-[calc(100dvh-1.5rem)] w-full overflow-y-auto rounded-xl border border-border bg-card p-4 shadow-lg outline-none sm:p-6',
                    estreito ? 'max-w-md' : 'max-w-2xl',
                )}
            >
                <h2 id={tituloId} className="text-lg font-semibold text-foreground">
                    {titulo}
                </h2>
                <div className="mt-4">{children}</div>
            </div>
        </div>,
        document.body,
    );
}

export default function TreinoAluno({ tipo, alunoId, treinos, exercicios }: Props) {
    const erros = usePage().props.errors as Record<string, string>;
    const [formularioAberto, setFormularioAberto] = useState(false);
    const [prontoAberto, setProntoAberto] = useState(false);
    const [editando, setEditando] = useState<ExercicioTreinoItem | null>(null);
    const [pendente, setPendente] = useState<ExercicioTreinoItem | null>(null);
    const form = useForm({
        agrupamento: '',
        exercicio: '',
        serie: '',
        repeticao: '',
        obs: '',
    });
    const pronto = useForm({
        nivel: '',
        tipo,
        id_aluno: alunoId,
    });

    const adicionar = (event: FormEvent) => {
        event.preventDefault();
        form.post(`/professor/${alunoId}/aluno/treino/${tipo}`, {
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                setFormularioAberto(false);
            },
        });
    };

    const fecharFormulario = useCallback(() => {
        setFormularioAberto(false);
        form.reset();
        form.clearErrors();
    }, [form]);

    useEffect(() => {
        if (form.errors.agrupamento || form.errors.exercicio || form.errors.serie || form.errors.repeticao) {
            setFormularioAberto(true);
        }
    }, [form.errors.agrupamento, form.errors.exercicio, form.errors.serie, form.errors.repeticao]);

    const aplicarPronto = (event: FormEvent) => {
        event.preventDefault();
        pronto.post('/professor/agrupamento/treino', {
            preserveScroll: true,
            onSuccess: () => {
                pronto.reset('nivel');
                setProntoAberto(false);
            },
        });
    };

    const fecharPronto = useCallback(() => {
        setProntoAberto(false);
        pronto.reset('nivel');
        pronto.clearErrors();
    }, [pronto]);

    const erroPronto = erros['mensagem.erro'];

    useEffect(() => {
        if (erroPronto) {
            setProntoAberto(true);
        }
    }, [erroPronto]);

    const { lista, arrastando, iniciarArraste, moverArraste, soltarArraste, deslocar } = useOrdemLista(
        treinos,
        tipo,
        (ids, falhou) => {
            router.patch(`/professor/${alunoId}/aluno/treino/${tipo}/ordem`, { ids }, {
                preserveScroll: true,
                preserveState: true,
                onError: falhou,
            });
        },
    );

    const confirmarExclusao = () => {
        if (!pendente) {
            return;
        }

        router.delete(`/professor/${pendente.id}/aluno/treino`, {
            data: { id: alunoId, tipo },
            preserveScroll: true,
        });
        setPendente(null);
    };

    const fecharExclusao = useCallback(() => setPendente(null), []);
    const fecharEdicao = useCallback(() => setEditando(null), []);
    const nivelSelecionado = niveis.find((nivel) => nivel.value === pronto.data.nivel)?.label;

    return (
        <>
            <Head title={`Treino ${tipo}`} />
            <div className="space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                        <PageHeader
                            backHref={`/professor/${alunoId}/aluno`}
                            backLabel="Ficha do aluno"
                            title={`Treino ${tipo}`}
                            description="Arraste um exercício para mudar a ordem, inclua novos, abra o GIF ou aplique um modelo pronto."
                            titleClassName="text-xl font-bold sm:text-2xl"
                        />
                    </div>
                    <div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:flex-row">
                        <Button type="button" variant="outline" className="w-full sm:w-auto" onClick={() => setProntoAberto(true)}>
                            <Layers className="h-4 w-4" />
                            Treino pronto
                        </Button>
                        <Button type="button" className="w-full sm:w-auto" onClick={() => setFormularioAberto(true)}>
                            <Plus className="h-4 w-4" />
                            Adicionar exercício
                        </Button>
                    </div>
                </div>

                {erros['mensagem.erro'] ? (
                    <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                        {erros['mensagem.erro']}
                    </p>
                ) : null}

                <section className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
                    <header className="flex items-center gap-3 border-b border-border bg-muted/50 px-4 py-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                            {tipo}
                        </div>
                        <div className="min-w-0">
                            <h2 className="font-semibold text-foreground">Exercícios</h2>
                            <p className="text-xs text-muted-foreground">{rotuloQuantidade(lista.length)}</p>
                        </div>
                    </header>

                    {lista.length === 0 ? (
                        <p className="px-4 py-8 text-center text-sm text-muted-foreground">Nenhum exercício neste treino.</p>
                    ) : (
                        <ul className="divide-y divide-border">
                            {lista.map((item) => (
                                <li
                                    key={item.id}
                                    data-exercicio={item.id}
                                    className={cn(
                                        'flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between',
                                        arrastando === item.id && 'bg-accent/60',
                                    )}
                                >
                                    <div className="flex min-w-0 items-center gap-3">
                                        <button
                                            type="button"
                                            aria-label={`Reordenar ${item.nome || 'exercício'}. Arraste ou use as setas.`}
                                            className="flex h-9 w-9 shrink-0 cursor-grab touch-none items-center justify-center rounded-md text-muted-foreground hover:bg-accent active:cursor-grabbing"
                                            onPointerDown={(event) => iniciarArraste(event, item.id)}
                                            onPointerMove={moverArraste}
                                            onPointerUp={soltarArraste}
                                            onPointerCancel={soltarArraste}
                                            onKeyDown={(event) => {
                                                if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') {
                                                    return;
                                                }

                                                event.preventDefault();
                                                deslocar(item.id, event.key === 'ArrowUp' ? -1 : 1);
                                            }}
                                        >
                                            <GripVertical className="h-4 w-4" />
                                        </button>
                                        <span className="flex h-9 min-w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 px-2 text-xs font-semibold text-primary">
                                            {item.rotulo}
                                        </span>
                                        <div className="min-w-0">
                                            <p className="break-words font-medium text-foreground">{item.nome || 'Exercício'}</p>
                                            {item.serie ? <p className="break-words text-xs text-muted-foreground">Série: {item.serie}</p> : null}
                                            {item.repeticao ? <p className="break-words text-xs text-muted-foreground">Repetição: {item.repeticao}</p> : null}
                                            {item.obs ? <p className="break-words text-xs text-muted-foreground">OBS: {item.obs}</p> : null}
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-3 gap-2 sm:flex sm:shrink-0">

                                        <Button asChild variant="outline" size="sm" className="w-full sm:w-auto">
                                            <Link href={`/professor/aluno/gif/${item.id}`}>
                                                <ImageIcon className="h-4 w-4" />
                                                GIF
                                            </Link>
                                        </Button>

                                        <Button type="button" variant="outline" size="sm" className="w-full sm:w-auto" onClick={() => setEditando(item)}>
                                            <Pencil className="h-4 w-4" />
                                            Editar
                                        </Button>

                                        <Button
                                            type="button"
                                            variant="destructive"
                                            size="sm"
                                            className="w-full sm:w-auto"
                                            onClick={() => setPendente(item)}
                                        >
                                            Excluir
                                        </Button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>
            <Dialogo aberto={formularioAberto} titulo="Adicionar exercício" onFechar={fecharFormulario}>
                <FormExercicio
                    embutido
                    agrupamento={form.data.agrupamento}
                    exercicio={form.data.exercicio}
                    serie={form.data.serie}
                    repeticao={form.data.repeticao}
                    obs={form.data.obs}
                    exercicios={exercicios}
                    erroAgrupamento={form.errors.agrupamento}
                    erroExercicio={form.errors.exercicio}
                    erroSerie={form.errors.serie}
                    erroRepeticao={form.errors.repeticao}
                    processing={form.processing}
                    onAgrupamento={(valor) => form.setData('agrupamento', valor)}
                    onExercicio={(valor) => form.setData('exercicio', valor)}
                    onSerie={(valor) => form.setData('serie', valor)}
                    onRepeticao={(valor) => form.setData('repeticao', valor)}
                    onObs={(valor) => form.setData('obs', valor)}
                    onSubmit={adicionar}
                    onCancelar={fecharFormulario}
                />
            </Dialogo>
            <Dialogo aberto={prontoAberto} titulo="Treino pronto" estreito onFechar={fecharPronto}>
                <form onSubmit={aplicarPronto} className="space-y-4">
                    <p className="text-sm text-muted-foreground">Aplica um modelo pronto no treino {tipo}.</p>
                    <div>
                        <Label htmlFor="nivel" className="text-xs font-medium text-muted-foreground">
                            Nível
                        </Label>
                        <Select
                            id="nivel"
                            value={pronto.data.nivel}
                            className="mt-1.5"
                            onChange={(event) => pronto.setData('nivel', event.target.value)}
                        >
                            <option value="">Selecione</option>
                            {niveis.map((nivel) => (
                                <option key={nivel.value} value={nivel.value}>
                                    {nivel.label}
                                </option>
                            ))}
                        </Select>
                    </div>
                    {erros['mensagem.erro'] ? <p className="text-sm text-destructive">{erros['mensagem.erro']}</p> : null}
                    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                        <Button asChild variant="outline" className="w-full sm:w-auto">
                            <Link href="/professor/agrupamentos">Editar agrupamentos</Link>
                        </Button>
                        <Button type="button" variant="outline" className="w-full sm:w-auto" onClick={fecharPronto}>
                            Cancelar
                        </Button>
                        <Button type="submit" className="w-full sm:w-auto" disabled={pronto.processing || pronto.data.nivel === ''}>
                            {nivelSelecionado ? `Aplicar ${nivelSelecionado}` : 'Aplicar modelo'}
                        </Button>
                    </div>
                </form>
            </Dialogo>
            {editando ? <FormEdicao key={editando.id} item={editando} onFechar={fecharEdicao} /> : null}
            <ConfirmDialog
                aberto={pendente !== null}
                titulo="Excluir exercício"
                descricao={`Excluir ${pendente?.nome || 'este exercício'} do treino ${tipo}?`}
                rotuloConfirmar="Excluir"
                destrutivo
                onConfirmar={confirmarExclusao}
                onFechar={fecharExclusao}
            />
        </>
    );
}

TreinoAluno.layout = (page: ReactNode) => <AppLayout>{page}</AppLayout>;
