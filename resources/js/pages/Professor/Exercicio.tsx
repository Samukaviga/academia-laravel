import { Head, Link, router, useForm } from '@inertiajs/react';
import { BadgeCheck, BadgeX, Filter, Plus, Search, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { ExercicioDialog } from '@/components/professor/ExercicioDialog';
import { ExerciciosContadores, type ContadoresExercicios } from '@/components/professor/ExerciciosContadores';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { agrupamentosCadastro } from '@/constants/agrupamentos';
import AppLayout from '@/Layouts/AppLayout';
import { cn } from '@/lib/utils';

type ExercicioItem = {
    id: number;
    nome: string;
    agrupamento: string;
    ativo: boolean;
    imagem: string | null;
};

type LinkPagina = {
    url: string | null;
    label: string;
    active: boolean;
};

type AcaoExercicio = {
    tipo: 'desativar' | 'reativar';
    id: number;
    nome: string;
};

type Dialogo = { tipo: 'criar' } | { tipo: 'editar'; exercicio: ExercicioItem };

type Props = {
    exercicios: {
        data: ExercicioItem[];
        links: LinkPagina[];
    };
    filtro: string;
    agrupamento: string;
    situacao: string;
    contadores: ContadoresExercicios;
};

const BUSCA_MS = 400;
const PROPS_LISTA = ['exercicios', 'filtro', 'agrupamento', 'situacao'] as const;

function rotulo(label: string): string {
    if (label.includes('Previous') || label.includes('Anterior')) {
        return 'Anterior';
    }
    if (label.includes('Next') || label.includes('Próxima') || label.includes('Próximo')) {
        return 'Próxima';
    }
    return label;
}

function ehNavegacao(label: string): boolean {
    return rotulo(label) === 'Anterior' || rotulo(label) === 'Próxima';
}

function rotuloAgrupamento(valor: string): string {
    return agrupamentosCadastro.find((item) => item.value === valor)?.label ?? (valor || '—');
}

function inicial(nome: string): string {
    const letra = nome.trim().charAt(0).toUpperCase();
    return letra || '?';
}

function parametrosBusca(nome: string, agrupamento: string, situacao: string): Record<string, string> {
    const params: Record<string, string> = {};
    const nomeLimpo = nome.trim();

    if (nomeLimpo !== '') {
        params.nome = nomeLimpo;
    }
    if (agrupamento !== '') {
        params.agrupamento = agrupamento;
    }
    if (situacao === 'ativos' || situacao === 'inativos') {
        params.situacao = situacao;
    }

    return params;
}

function Situacao({ ativo }: { ativo: boolean }) {
    if (ativo) {
        return (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-success/20 bg-success/10 px-2 py-0.5 text-xs font-medium text-success">
                <BadgeCheck className="h-3.5 w-3.5" />
                Ativo
            </span>
        );
    }

    return (
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
            <BadgeX className="h-3.5 w-3.5" />
            Inativo
        </span>
    );
}

function Miniatura({ exercicio }: { exercicio: ExercicioItem }) {
    if (exercicio.imagem) {
        return <img src={exercicio.imagem} alt="" className="h-10 w-10 shrink-0 rounded-md border border-border object-cover" />;
    }

    return (
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-primary text-sm font-semibold text-primary-foreground">
            {inicial(exercicio.nome)}
        </div>
    );
}

export default function Exercicio({ exercicios, filtro, agrupamento, situacao, contadores }: Props) {
    const [nome, setNome] = useState(filtro ?? '');
    const [buscando, setBuscando] = useState(false);
    const [acao, setAcao] = useState<AcaoExercicio | null>(null);
    const [dialogo, setDialogo] = useState<Dialogo | null>(null);
    const [arquivoKey, setArquivoKey] = useState(0);
    const buscaId = useRef(0);
    const situacaoAtual = situacao === 'ativos' || situacao === 'inativos' ? situacao : '';
    const agrupamentoAtual = agrupamentosCadastro.some((item) => item.value === agrupamento) ? agrupamento : '';
    const filtrado = (filtro ?? '').trim() !== '' || agrupamentoAtual !== '' || situacaoAtual !== '';
    const form = useForm<{ agrupamento: string; nome: string; imagem: File | null }>({
        agrupamento: '',
        nome: '',
        imagem: null,
    });

    const consultar = useCallback((proximoNome: string, proximoAgrupamento: string, proximaSituacao: string) => {
        const id = ++buscaId.current;
        router.cancelAll({ async: true, sync: false, prefetch: false });
        router.get('/professor/exercicio', parametrosBusca(proximoNome, proximoAgrupamento, proximaSituacao), {
            only: [...PROPS_LISTA],
            preserveState: true,
            preserveScroll: true,
            replace: true,
            async: true,
            onStart: () => setBuscando(true),
            onFinish: () => {
                if (id === buscaId.current) {
                    setBuscando(false);
                }
            },
            onCancel: () => {
                if (id === buscaId.current) {
                    setBuscando(false);
                }
            },
        });
    }, []);

    useEffect(() => {
        setNome(filtro ?? '');
    }, [filtro]);

    useEffect(() => {
        if (nome.trim() === (filtro ?? '')) {
            return;
        }

        const timer = window.setTimeout(() => consultar(nome, agrupamentoAtual, situacaoAtual), BUSCA_MS);

        return () => window.clearTimeout(timer);
    }, [nome, filtro, agrupamentoAtual, situacaoAtual, consultar]);

    const pesquisar = (event: FormEvent) => {
        event.preventDefault();
        consultar(nome, agrupamentoAtual, situacaoAtual);
    };

    const abrirCriar = () => {
        form.clearErrors();
        form.setData({ agrupamento: '', nome: '', imagem: null });
        setArquivoKey((valor) => valor + 1);
        setDialogo({ tipo: 'criar' });
    };

    const abrirEditar = (exercicio: ExercicioItem) => {
        form.clearErrors();
        form.setData({ agrupamento: exercicio.agrupamento, nome: exercicio.nome, imagem: null });
        setArquivoKey((valor) => valor + 1);
        setDialogo({ tipo: 'editar', exercicio });
    };

    const fecharDialogo = useCallback(() => setDialogo(null), []);

    const salvar = (event: FormEvent) => {
        event.preventDefault();
        if (!dialogo) {
            return;
        }

        const opcoes = {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setDialogo(null);
                form.reset();
            },
        };

        if (dialogo.tipo === 'criar') {
            form.post('/professor/exercicio/adicionar', opcoes);
            return;
        }

        form.post(`/professor/exercicio/${dialogo.exercicio.id}`, opcoes);
    };

    const confirmarAcao = () => {
        if (!acao) {
            return;
        }

        if (acao.tipo === 'desativar') {
            router.delete(`/professor/exercicio/${acao.id}`, { preserveScroll: true });
        } else {
            router.post(`/professor/exercicio/${acao.id}/reativar`, {}, { preserveScroll: true });
        }

        setAcao(null);
    };

    const fecharAcao = useCallback(() => setAcao(null), []);

    const acoes = (exercicio: ExercicioItem) => (
        <>
            <Button size="sm" variant="outline" className="w-full md:w-auto" onClick={() => abrirEditar(exercicio)}>
                Editar
            </Button>
            {exercicio.ativo ? (
                <Button
                    size="sm"
                    variant="destructive"
                    className="w-full md:w-auto"
                    onClick={() => setAcao({ tipo: 'desativar', id: exercicio.id, nome: exercicio.nome })}
                >
                    Desativar
                </Button>
            ) : (
                <Button
                    size="sm"
                    variant="outline"
                    className="w-full md:w-auto"
                    onClick={() => setAcao({ tipo: 'reativar', id: exercicio.id, nome: exercicio.nome })}
                >
                    Reativar
                </Button>
            )}
        </>
    );

    return (
        <>
            <Head title="Exercícios" />
            <div className="space-y-6">
                <PageHeader
                    title="Exercícios"
                    description="Pesquise pelo nome ou pelo agrupamento. Desativar mantém o exercício nos treinos já montados."
                    titleClassName="font-bold"
                    actions={
                        <Button type="button" onClick={abrirCriar}>
                            <Plus className="h-4 w-4" />
                            Novo exercício
                        </Button>
                    }
                />

                <ExerciciosContadores contadores={contadores} />

                <form onSubmit={pesquisar} className="rounded-xl border border-border bg-card p-4 shadow-sm">
                    <div className="mb-3 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                            <Filter className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm font-medium text-foreground">Filtros</span>
                            {filtrado ? (
                                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-semibold text-primary-foreground">
                                    !
                                </span>
                            ) : null}
                        </div>
                        {filtrado ? (
                            <Button asChild type="button" variant="ghost" size="sm" className="text-muted-foreground">
                                <Link
                                    href="/professor/exercicio"
                                    async
                                    only={[...PROPS_LISTA]}
                                    preserveState
                                    preserveScroll
                                    replace
                                    onClick={() => setNome('')}
                                >
                                    <X className="h-4 w-4" />
                                    Limpar
                                </Link>
                            </Button>
                        ) : null}
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="min-w-0 sm:col-span-2">
                            <Label htmlFor="nome" className="text-xs font-medium text-muted-foreground">
                                Nome
                            </Label>
                            <div className="relative mt-1.5">
                                <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                <Input
                                    id="nome"
                                    value={nome}
                                    className="h-10 pl-9"
                                    placeholder="Buscar exercício"
                                    onChange={(event) => setNome(event.target.value)}
                                />
                            </div>
                        </div>
                        <div className="min-w-0">
                            <Label htmlFor="agrupamento-filtro" className="text-xs font-medium text-muted-foreground">
                                Agrupamento
                            </Label>
                            <Select
                                id="agrupamento-filtro"
                                value={agrupamentoAtual || 'todos'}
                                className="mt-1.5"
                                onChange={(event) => consultar(nome, event.target.value === 'todos' ? '' : event.target.value, situacaoAtual)}
                            >
                                <option value="todos">Todos</option>
                                {agrupamentosCadastro.map((item) => (
                                    <option key={item.value} value={item.value}>
                                        {item.label}
                                    </option>
                                ))}
                            </Select>
                        </div>
                        <div className="min-w-0">
                            <Label htmlFor="situacao" className="text-xs font-medium text-muted-foreground">
                                Situação
                            </Label>
                            <Select
                                id="situacao"
                                value={situacaoAtual || 'todos'}
                                className="mt-1.5"
                                onChange={(event) => consultar(nome, agrupamentoAtual, event.target.value === 'todos' ? '' : event.target.value)}
                            >
                                <option value="todos">Todos</option>
                                <option value="ativos">Ativos</option>
                                <option value="inativos">Inativos</option>
                            </Select>
                        </div>
                    </div>
                </form>

                <div className={cn('overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-opacity', buscando && 'opacity-60')}>
                    {exercicios.data.length === 0 ? (
                        <p className="px-4 py-8 text-center text-sm text-muted-foreground">Nenhum exercício encontrado.</p>
                    ) : (
                        <>
                            <ul className="divide-y divide-border md:hidden">
                                {exercicios.data.map((exercicio) => (
                                    <li key={exercicio.id} className="flex flex-col gap-3 p-4">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex min-w-0 items-center gap-3">
                                                <Miniatura exercicio={exercicio} />
                                                <div className="min-w-0">
                                                    <p className="truncate font-medium text-foreground">{exercicio.nome}</p>
                                                    <p className="text-xs text-muted-foreground">{rotuloAgrupamento(exercicio.agrupamento)}</p>
                                                </div>
                                            </div>
                                            <Situacao ativo={exercicio.ativo} />
                                        </div>
                                        <div className="grid grid-cols-2 gap-2">{acoes(exercicio)}</div>
                                    </li>
                                ))}
                            </ul>

                            <div className="hidden overflow-x-auto md:block">
                                <table className="w-full text-left text-sm">
                                    <thead className="border-b border-border bg-muted/50 text-muted-foreground">
                                        <tr>
                                            <th className="px-4 py-3 font-medium">Exercício</th>
                                            <th className="px-4 py-3 font-medium">Agrupamento</th>
                                            <th className="px-4 py-3 font-medium">Situação</th>
                                            <th className="px-4 py-3 font-medium">Ações</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {exercicios.data.map((exercicio) => (
                                            <tr key={exercicio.id} className="border-b border-border last:border-0">
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center gap-3">
                                                        <Miniatura exercicio={exercicio} />
                                                        <p className="font-medium text-foreground">{exercicio.nome}</p>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 text-foreground">{rotuloAgrupamento(exercicio.agrupamento)}</td>
                                                <td className="px-4 py-3">
                                                    <Situacao ativo={exercicio.ativo} />
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="flex gap-2">{acoes(exercicio)}</div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    )}

                    {exercicios.links.length > 3 ? (
                        <nav className="flex flex-wrap gap-2 border-t border-border px-4 py-3">
                            {exercicios.links.map((link, index) => {
                                const classe = cn(
                                    'inline-flex min-h-9 items-center rounded-md border px-3 py-1.5 text-sm',
                                    !ehNavegacao(link.label) && !link.active && 'hidden sm:inline-flex',
                                    link.active
                                        ? 'border-primary bg-primary text-primary-foreground'
                                        : 'border-border bg-card text-foreground hover:bg-accent',
                                );

                                return link.url ? (
                                    <Link
                                        key={`${link.label}-${index}`}
                                        href={link.url}
                                        className={classe}
                                        async
                                        only={[...PROPS_LISTA]}
                                        preserveState
                                        preserveScroll
                                    >
                                        {rotulo(link.label)}
                                    </Link>
                                ) : (
                                    <span key={`${link.label}-${index}`} className={cn(classe, 'text-muted-foreground')}>
                                        {rotulo(link.label)}
                                    </span>
                                );
                            })}
                        </nav>
                    ) : null}
                </div>
            </div>
            <ExercicioDialog
                aberto={dialogo !== null}
                titulo={dialogo?.tipo === 'editar' ? 'Editar exercício' : 'Novo exercício'}
                rotuloConfirmar={dialogo?.tipo === 'editar' ? 'Salvar' : 'Adicionar'}
                agrupamento={form.data.agrupamento}
                nome={form.data.nome}
                imagemAtual={dialogo?.tipo === 'editar' ? dialogo.exercicio.imagem : null}
                arquivoKey={arquivoKey}
                erros={form.errors}
                processando={form.processing}
                onAgrupamento={(valor) => form.setData('agrupamento', valor)}
                onNome={(valor) => form.setData('nome', valor)}
                onImagem={(arquivo) => form.setData('imagem', arquivo)}
                onSubmit={salvar}
                onFechar={fecharDialogo}
            />
            <ConfirmDialog
                aberto={acao !== null}
                titulo={acao?.tipo === 'reativar' ? 'Reativar exercício' : 'Desativar exercício'}
                descricao={
                    acao?.tipo === 'reativar'
                        ? `Reativar ${acao.nome}?`
                        : `Desativar ${acao?.nome ?? ''}? O cadastro permanece e os treinos já montados não mudam.`
                }
                rotuloConfirmar={acao?.tipo === 'reativar' ? 'Reativar' : 'Desativar'}
                destrutivo={acao?.tipo !== 'reativar'}
                onConfirmar={confirmarAcao}
                onFechar={fecharAcao}
            />
        </>
    );
}

Exercicio.layout = (page: ReactNode) => <AppLayout>{page}</AppLayout>;
