import { Head, router, useForm } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useCallback, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import type { ExercicioOpcao } from '@/components/professor/CamposExercicio';
import { FormExercicio } from '@/components/treino/FormExercicio';
import type { ExercicioTreinoItem } from '@/components/treino/ListaExercicios';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { niveis } from '@/constants/agrupamentos';
import AppLayout from '@/Layouts/AppLayout';

type Props = {
    tipo: string;
    nivel: string;
    agrupamentos: ExercicioTreinoItem[];
    exercicios: ExercicioOpcao[];
};

function rotuloQuantidade(total: number): string {
    return total === 1 ? '1 exercício' : `${total} exercícios`;
}

function DialogoAdicionar({ aberto, onFechar, children }: { aberto: boolean; onFechar: () => void; children: ReactNode }) {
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
                className="relative z-[71] max-h-[calc(100dvh-1.5rem)] w-full max-w-2xl overflow-y-auto rounded-xl border border-border bg-card p-4 shadow-lg outline-none sm:p-6"
            >
                <h2 id={tituloId} className="text-lg font-semibold text-foreground">
                    Adicionar exercício
                </h2>
                <div className="mt-4">{children}</div>
            </div>
        </div>,
        document.body,
    );
}

export default function EditarAgrupamento({ tipo, nivel, agrupamentos, exercicios }: Props) {
    const titulo = niveis.find((item) => item.value === String(nivel))?.label ?? nivel;
    const [pendente, setPendente] = useState<ExercicioTreinoItem | null>(null);
    const [formularioAberto, setFormularioAberto] = useState(false);
    const form = useForm({
        agrupamento: '',
        exercicio: '',
        serie: '',
        obs: '',
        nivel,
        tipo,
    });

    const adicionar = (event: FormEvent) => {
        event.preventDefault();
        form.post('/professor/agrupamento/adicionar', {
            preserveScroll: true,
            onSuccess: () => {
                form.reset('agrupamento', 'exercicio', 'serie', 'obs');
                setFormularioAberto(false);
            },
        });
    };

    const fecharFormulario = useCallback(() => {
        setFormularioAberto(false);
        form.reset('agrupamento', 'exercicio', 'serie', 'obs');
        form.clearErrors();
    }, [form]);

    useEffect(() => {
        if (form.errors.agrupamento || form.errors.exercicio || form.errors.serie) {
            setFormularioAberto(true);
        }
    }, [form.errors.agrupamento, form.errors.exercicio, form.errors.serie]);

    const confirmarExclusao = () => {
        if (!pendente) {
            return;
        }

        router.delete('/professor/agrupamento/deletar', {
            data: { id: pendente.id, agrupamento: tipo, nivel },
            preserveScroll: true,
        });
        setPendente(null);
    };

    const fecharExclusao = useCallback(() => setPendente(null), []);

    return (
        <>
            <Head title={`${titulo} — ${tipo}`} />
            <div className="space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                        <PageHeader
                            backHref="/professor/agrupamentos"
                            backLabel="Agrupamentos"
                            title={`Treino ${tipo} — ${titulo}`}
                            description="Exercícios deste modelo. Incluir ou excluir aqui não altera treinos já copiados para os alunos."
                            titleClassName="text-xl font-bold sm:text-2xl"
                        />
                    </div>
                    <Button type="button" className="w-full shrink-0 sm:w-auto" onClick={() => setFormularioAberto(true)}>
                        <Plus className="h-4 w-4" />
                        Adicionar exercício
                    </Button>
                </div>

                <section className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
                    <header className="flex items-center gap-3 border-b border-border bg-muted/50 px-4 py-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                            {tipo}
                        </div>
                        <div className="min-w-0">
                            <h2 className="font-semibold text-foreground">{titulo}</h2>
                            <p className="text-xs text-muted-foreground">{rotuloQuantidade(agrupamentos.length)}</p>
                        </div>
                    </header>

                    {agrupamentos.length === 0 ? (
                        <p className="px-4 py-8 text-center text-sm text-muted-foreground">Nenhum exercício neste agrupamento.</p>
                    ) : (
                        <ul className="divide-y divide-border">
                            {agrupamentos.map((item) => (
                                <li key={item.id} className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="min-w-0">
                                        <p className="text-xs text-muted-foreground">{item.rotulo}</p>
                                        <p className="break-words font-medium text-foreground">{item.nome || 'Exercício'}</p>
                                        {item.serie ? <p className="break-words text-xs text-muted-foreground">{item.serie}</p> : null}
                                    </div>
                                    <Button type="button" variant="destructive" size="sm" className="w-full sm:w-auto" onClick={() => setPendente(item)}>
                                        Excluir
                                    </Button>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>

            </div>
            <DialogoAdicionar aberto={formularioAberto} onFechar={fecharFormulario}>
                <FormExercicio
                    embutido
                    agrupamento={form.data.agrupamento}
                    exercicio={form.data.exercicio}
                    serie={form.data.serie}
                    obs={form.data.obs}
                    exercicios={exercicios}
                    erroAgrupamento={form.errors.agrupamento}
                    erroExercicio={form.errors.exercicio}
                    erroSerie={form.errors.serie}
                    processing={form.processing}
                    onAgrupamento={(valor) => form.setData('agrupamento', valor)}
                    onExercicio={(valor) => form.setData('exercicio', valor)}
                    onSerie={(valor) => form.setData('serie', valor)}
                    onObs={(valor) => form.setData('obs', valor)}
                    onSubmit={adicionar}
                    onCancelar={fecharFormulario}
                />
            </DialogoAdicionar>
            <ConfirmDialog
                aberto={pendente !== null}
                titulo="Excluir exercício"
                descricao={`Excluir ${pendente?.nome || 'este exercício'} do modelo? Os treinos já copiados para alunos permanecem.`}
                rotuloConfirmar="Excluir"
                destrutivo
                onConfirmar={confirmarExclusao}
                onFechar={fecharExclusao}
            />
        </>
    );
}

EditarAgrupamento.layout = (page: ReactNode) => <AppLayout>{page}</AppLayout>;
