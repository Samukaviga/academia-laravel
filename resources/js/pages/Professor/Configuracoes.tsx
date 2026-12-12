import { Head, useForm, usePage } from '@inertiajs/react';
import { Bell, CreditCard, type LucideIcon } from 'lucide-react';
import { useState, type FormEvent, type ReactNode } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { PlanosConfiguracao, type PlanoItem } from '@/components/professor/PlanosConfiguracao';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { InputError } from '@/components/ui/input-error';
import { Label } from '@/components/ui/label';
import AppLayout from '@/Layouts/AppLayout';
import { cn } from '@/lib/utils';

type Props = {
    antecedenciaDias: number;
    planos: PlanoItem[];
};

type Secao = 'alertas' | 'planos';

const CHAVE_SECAO = 'professor.configuracoes.secao';

function secaoInicial(erros: Partial<Record<string, string>>): Secao {
    if (erros.nome || erros.plano) {
        return 'planos';
    }

    if (erros.antecedencia_dias) {
        return 'alertas';
    }

    if (typeof window === 'undefined') {
        return 'alertas';
    }

    return window.sessionStorage.getItem(CHAVE_SECAO) === 'planos' ? 'planos' : 'alertas';
}

function rotuloPlanos(quantidade: number): string {
    return quantidade === 1 ? '1 plano' : `${quantidade} planos`;
}

export default function Configuracoes({ antecedenciaDias, planos }: Props) {
    const errosPagina = usePage().props.errors as Partial<Record<string, string>>;
    const [secao, setSecao] = useState<Secao>(() => secaoInicial(errosPagina));
    const form = useForm<{ antecedencia_dias: number | '' }>({
        antecedencia_dias: antecedenciaDias,
    });

    const escolher = (proxima: Secao) => {
        setSecao(proxima);
        window.sessionStorage.setItem(CHAVE_SECAO, proxima);
        window.requestAnimationFrame(() => document.getElementById(`secao-${proxima}`)?.focus());
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.put('/professor/configuracoes/alertas');
    };

    const abas: { id: Secao; label: string; detalhe: string; icon: LucideIcon }[] = [
        { id: 'alertas', label: 'Alertas', detalhe: 'Sininho da troca', icon: Bell },
        { id: 'planos', label: 'Planos', detalhe: rotuloPlanos(planos.length), icon: CreditCard },
    ];

    return (
        <>
            <Head title="Configurações" />
            <div className="space-y-6">
                <PageHeader
                    title="Configurações"
                    description="Alertas da troca e planos da academia."
                    titleClassName="font-bold"
                />

                <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm md:grid md:grid-cols-[240px_minmax(0,1fr)]">
                    <nav
                        className="flex flex-col gap-1 border-b border-border bg-muted/40 p-3 md:border-b-0 md:border-r"
                        role="tablist"
                        aria-orientation="vertical"
                        aria-label="Seções"
                        onKeyDown={(event) => {
                            const atual = abas.findIndex((aba) => aba.id === secao);
                            const proxima =
                                event.key === 'ArrowDown' || event.key === 'ArrowRight'
                                    ? abas[(atual + 1) % abas.length]
                                    : event.key === 'ArrowUp' || event.key === 'ArrowLeft'
                                      ? abas[(atual - 1 + abas.length) % abas.length]
                                      : null;

                            if (!proxima) {
                                return;
                            }

                            event.preventDefault();
                            escolher(proxima.id);
                        }}
                    >
                        {abas.map((aba) => {
                            const Icon = aba.icon;
                            const ativa = secao === aba.id;

                            return (
                                <button
                                    key={aba.id}
                                    type="button"
                                    role="tab"
                                    id={`secao-${aba.id}`}
                                    aria-selected={ativa}
                                    aria-controls={`painel-${aba.id}`}
                                    tabIndex={ativa ? 0 : -1}
                                    onClick={() => escolher(aba.id)}
                                    className={cn(
                                        'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors',
                                        ativa
                                            ? 'bg-background text-foreground shadow-sm'
                                            : 'text-muted-foreground hover:bg-background/70 hover:text-foreground',
                                    )}
                                >
                                    <span
                                        className={cn(
                                            'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
                                            ativa ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground',
                                        )}
                                    >
                                        <Icon className="h-4 w-4" />
                                    </span>
                                    <span className="min-w-0">
                                        <span className="block text-sm font-medium">{aba.label}</span>
                                        <span className="block truncate text-xs text-muted-foreground">{aba.detalhe}</span>
                                    </span>
                                </button>
                            );
                        })}
                    </nav>

                    <div>
                        <section
                            role="tabpanel"
                            id="painel-alertas"
                            aria-labelledby="secao-alertas"
                            hidden={secao !== 'alertas'}
                        >
                            <header className="flex items-center gap-3 border-b border-border bg-muted/50 px-4 py-3 md:px-6">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                                    <Bell className="h-5 w-5" />
                                </div>
                                <div className="min-w-0">
                                    <h2 className="font-semibold text-foreground">Alertas</h2>
                                    <p className="text-xs text-muted-foreground">Quem entra no sininho da troca de treino.</p>
                                </div>
                            </header>

                            <form onSubmit={submit} className="space-y-4 p-4 md:p-6">
                                <p className="text-sm text-muted-foreground">
                                    O sininho avisa alunos ativos com data de troca no dia, atrasada ou dentro da antecedência.
                                    Quem está sem data não entra aqui.
                                </p>

                                <div>
                                    <Label htmlFor="antecedencia_dias">Avisar com quantos dias de antecedência</Label>
                                    <Input
                                        id="antecedencia_dias"
                                        type="number"
                                        min={0}
                                        max={90}
                                        step={1}
                                        className="mt-1.5 max-w-[8rem]"
                                        value={form.data.antecedencia_dias}
                                        onChange={(event) =>
                                            form.setData('antecedencia_dias', event.target.value === '' ? '' : Number(event.target.value))
                                        }
                                        required
                                    />
                                    <p className="mt-1 text-xs text-muted-foreground">De 0 a 90. Zero avisa só no dia e os atrasados.</p>
                                    <InputError message={form.errors.antecedencia_dias} />
                                </div>

                                <Button type="submit" disabled={form.processing}>
                                    {form.processing ? 'Salvando...' : 'Salvar'}
                                </Button>
                            </form>
                        </section>

                        <section
                            role="tabpanel"
                            id="painel-planos"
                            aria-labelledby="secao-planos"
                            hidden={secao !== 'planos'}
                        >
                            <header className="flex items-center gap-3 border-b border-border bg-muted/50 px-4 py-3 md:px-6">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                                    <CreditCard className="h-5 w-5" />
                                </div>
                                <div className="min-w-0">
                                    <h2 className="font-semibold text-foreground">Planos</h2>
                                    <p className="text-xs text-muted-foreground">
                                        O plano padrão entra no cadastro de aluno novo. A troca de um aluno fica na ficha dele.
                                    </p>
                                </div>
                            </header>

                            <PlanosConfiguracao planos={planos} />
                        </section>
                    </div>
                </div>
            </div>
        </>
    );
}

Configuracoes.layout = (page: ReactNode) => <AppLayout>{page}</AppLayout>;
