import { Head, Link, router } from '@inertiajs/react';
import { BadgeCheck, BadgeX, CalendarClock, CircleCheck, Filter, Search, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { AlunosContadores, type ContadoresAlunos } from '@/components/professor/AlunosContadores';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import AppLayout from '@/Layouts/AppLayout';
import { cn } from '@/lib/utils';

type AlunoItem = {
    id: number;
    name: string;
    ativo: boolean;
    data_troca: string;
    precisa_trocar: boolean;
    plano: string;
    categoria: string;
    vencimento: string;
    pagamento: string;
};

type LinkPagina = {
    url: string | null;
    label: string;
    active: boolean;
};

type AcaoAluno = {
    tipo: 'inativar' | 'reativar';
    id: number;
    nome: string;
};

type PlanoOpcao = {
    id: number;
    nome: string;
};

type AssinaturaOpcao = {
    id: number;
    nome: string;
};

type Props = {
    alunos: {
        data: AlunoItem[];
        links: LinkPagina[];
    };
    filtro: string;
    situacao: string;
    troca: string;
    plano: string;
    planos: PlanoOpcao[];
    categoria: string;
    assinaturas: AssinaturaOpcao[];
    pagamento: string;
    contadores: ContadoresAlunos;
};

const coresAvatar = ['bg-emerald-500', 'bg-blue-500', 'bg-violet-500', 'bg-amber-500', 'bg-rose-500'];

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

function inicial(nome: string): string {
    const letra = nome.trim().charAt(0).toUpperCase();
    return letra || '?';
}

function corAvatar(nome: string): string {
    const codigo = nome.charCodeAt(0) || 0;
    return coresAvatar[codigo % coresAvatar.length];
}

function StatusTroca({ precisaTrocar }: { precisaTrocar: boolean }) {
    if (precisaTrocar) {
        return (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-300">
                <CalendarClock className="h-3.5 w-3.5" />
                Precisa trocar
            </span>
        );
    }

    return (
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-success/20 bg-success/10 px-2 py-0.5 text-xs font-medium text-success">
            <CircleCheck className="h-3.5 w-3.5" />
            Em dia
        </span>
    );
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

const BUSCA_MS = 400;
const PROPS_LISTA = ['alunos', 'filtro', 'situacao', 'troca', 'plano', 'planos', 'categoria', 'assinaturas', 'pagamento'] as const;

function planoAtualDe(plano: string, planos: PlanoOpcao[]): string {
    if (plano === 'sem') {
        return 'sem';
    }

    return planos.some((item) => String(item.id) === plano) ? plano : '';
}

function categoriaAtualDe(categoria: string, assinaturas: AssinaturaOpcao[]): string {
    if (categoria === 'academia' || categoria === 'assinantes') {
        return categoria;
    }

    return assinaturas.some((item) => String(item.id) === categoria) ? categoria : '';
}

function parametrosBusca(
    nome: string,
    situacao: string,
    troca: string,
    plano: string,
    categoria: string,
    pagamento: string,
): Record<string, string> {
    const params: Record<string, string> = {};
    const nomeLimpo = nome.trim();

    if (nomeLimpo !== '') {
        params.nome = nomeLimpo;
    }
    if (situacao === 'ativos' || situacao === 'inativos') {
        params.situacao = situacao;
    }
    if (troca === 'precisa' || troca === 'em_dia') {
        params.troca = troca;
    }
    if (plano !== '') {
        params.plano = plano;
    }
    if (categoria !== '') {
        params.categoria = categoria;
    }
    if (pagamento === 'pago' || pagamento === 'devendo') {
        params.pagamento = pagamento;
    }

    return params;
}

export default function Index({ alunos, filtro, situacao, troca, plano, planos, categoria, assinaturas, pagamento, contadores }: Props) {
    const [nome, setNome] = useState(filtro ?? '');
    const [buscando, setBuscando] = useState(false);
    const [acao, setAcao] = useState<AcaoAluno | null>(null);
    const buscaId = useRef(0);
    const situacaoAtual = situacao === 'ativos' || situacao === 'inativos' ? situacao : '';
    const trocaAtual = troca === 'precisa' || troca === 'em_dia' ? troca : '';
    const planoAtual = planoAtualDe(plano ?? '', planos ?? []);
    const categoriaAtual = categoriaAtualDe(categoria ?? '', assinaturas ?? []);
    const pagamentoAtual = pagamento === 'pago' || pagamento === 'devendo' ? pagamento : '';
    const filtrado =
        (filtro ?? '').trim() !== '' ||
        situacaoAtual !== '' ||
        trocaAtual !== '' ||
        planoAtual !== '' ||
        categoriaAtual !== '' ||
        pagamentoAtual !== '';

    const consultar = useCallback(
        (
            proximoNome: string,
            proximaSituacao: string,
            proximaTroca: string,
            proximoPlano: string,
            proximaCategoria: string,
            proximoPagamento: string,
        ) => {
        const id = ++buscaId.current;
        router.cancelAll({ async: true, sync: false, prefetch: false });
        router.get('/professor/alunos', parametrosBusca(proximoNome, proximaSituacao, proximaTroca, proximoPlano, proximaCategoria, proximoPagamento), {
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
        },
        [],
    );

    useEffect(() => {
        setNome(filtro ?? '');
    }, [filtro]);

    useEffect(() => {
        if (nome.trim() === (filtro ?? '')) {
            return;
        }

        const timer = window.setTimeout(
            () => consultar(nome, situacaoAtual, trocaAtual, planoAtual, categoriaAtual, pagamentoAtual),
            BUSCA_MS,
        );

        return () => window.clearTimeout(timer);
    }, [nome, filtro, situacaoAtual, trocaAtual, planoAtual, categoriaAtual, pagamentoAtual, consultar]);

    const pesquisar = (event: FormEvent) => {
        event.preventDefault();
        consultar(nome, situacaoAtual, trocaAtual, planoAtual, categoriaAtual, pagamentoAtual);
    };

    const confirmarAcao = () => {
        if (!acao) {
            return;
        }

        if (acao.tipo === 'inativar') {
            router.delete(`/professor/aluno/excluir/${acao.id}`);
        } else {
            router.post(`/professor/aluno/reativar/${acao.id}`);
        }

        setAcao(null);
    };

    const fecharAcao = useCallback(() => setAcao(null), []);

    return (
        <>
            <Head title="Alunos" />
            <div className="space-y-6">
                <PageHeader
                    title="Alunos"
                    description="Pesquise pelo nome ou abra a ficha. Inativar mantém o aluno e os treinos."
                    titleClassName="font-bold"
                />

                <AlunosContadores contadores={contadores} />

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
                                    href="/professor/alunos"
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
                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
                        <div className="min-w-0 sm:col-span-2 xl:col-span-1">
                            <Label htmlFor="nome" className="text-xs font-medium text-muted-foreground">
                                Nome
                            </Label>
                            <div className="relative mt-1.5">
                                <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                <Input
                                    id="nome"
                                    value={nome}
                                    className="h-10 pl-9"
                                    placeholder="Buscar aluno"
                                    onChange={(event) => setNome(event.target.value)}
                                />
                            </div>
                        </div>
                        <div className="min-w-0">
                            <Label htmlFor="situacao" className="text-xs font-medium text-muted-foreground">
                                Situação
                            </Label>
                            <Select
                                id="situacao"
                                value={situacaoAtual || 'todos'}
                                className="mt-1.5"
                                onChange={(event) =>
                                    consultar(
                                        nome,
                                        event.target.value === 'todos' ? '' : event.target.value,
                                        trocaAtual,
                                        planoAtual,
                                        categoriaAtual,
                                        pagamentoAtual,
                                    )
                                }
                            >
                                <option value="todos">Todos</option>
                                <option value="ativos">Ativos</option>
                                <option value="inativos">Inativos</option>
                            </Select>
                        </div>
                        <div className="min-w-0">
                            <Label htmlFor="troca" className="text-xs font-medium text-muted-foreground">
                                Status
                            </Label>
                            <Select
                                id="troca"
                                value={trocaAtual || 'todos'}
                                className="mt-1.5"
                                onChange={(event) =>
                                    consultar(
                                        nome,
                                        situacaoAtual,
                                        event.target.value === 'todos' ? '' : event.target.value,
                                        planoAtual,
                                        categoriaAtual,
                                        pagamentoAtual,
                                    )
                                }
                            >
                                <option value="todos">Todos</option>
                                <option value="precisa">Precisa trocar</option>
                                <option value="em_dia">Em dia</option>
                            </Select>
                        </div>
                        <div className="min-w-0">
                            <Label htmlFor="plano" className="text-xs font-medium text-muted-foreground">
                                Plano
                            </Label>
                            <Select
                                id="plano"
                                value={planoAtual || 'todos'}
                                className="mt-1.5"
                                onChange={(event) =>
                                    consultar(
                                        nome,
                                        situacaoAtual,
                                        trocaAtual,
                                        event.target.value === 'todos' ? '' : event.target.value,
                                        categoriaAtual,
                                        pagamentoAtual,
                                    )
                                }
                            >
                                <option value="todos">Todos</option>
                                {(planos ?? []).map((item) => (
                                    <option key={item.id} value={String(item.id)}>
                                        {item.nome}
                                    </option>
                                ))}
                                <option value="sem">Sem plano</option>
                            </Select>
                        </div>
                        <div className="min-w-0">
                            <Label htmlFor="categoria" className="text-xs font-medium text-muted-foreground">
                                Categoria
                            </Label>
                            <Select
                                id="categoria"
                                value={categoriaAtual || 'todos'}
                                className="mt-1.5"
                                onChange={(event) =>
                                    consultar(
                                        nome,
                                        situacaoAtual,
                                        trocaAtual,
                                        planoAtual,
                                        event.target.value === 'todos' ? '' : event.target.value,
                                        pagamentoAtual,
                                    )
                                }
                            >
                                <option value="todos">Todos</option>
                                <option value="academia">Academia</option>
                                <option value="assinantes">Assinantes</option>
                                {(assinaturas ?? []).map((item) => (
                                    <option key={item.id} value={String(item.id)}>
                                        {item.nome}
                                    </option>
                                ))}
                            </Select>
                        </div>
                        <div className="min-w-0">
                            <Label htmlFor="pagamento" className="text-xs font-medium text-muted-foreground">
                                Pagamento
                            </Label>
                            <Select
                                id="pagamento"
                                value={pagamentoAtual || 'todos'}
                                className="mt-1.5"
                                onChange={(event) =>
                                    consultar(
                                        nome,
                                        situacaoAtual,
                                        trocaAtual,
                                        planoAtual,
                                        categoriaAtual,
                                        event.target.value === 'todos' ? '' : event.target.value,
                                    )
                                }
                            >
                                <option value="todos">Todos</option>
                                <option value="pago">Pago</option>
                                <option value="devendo">Devendo</option>
                            </Select>
                        </div>
                    </div>
                </form>

                <div className={cn('overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-opacity', buscando && 'opacity-60')}>
                    {alunos.data.length === 0 ? (
                        <p className="px-4 py-8 text-center text-sm text-muted-foreground">Nenhum aluno encontrado.</p>
                    ) : (
                        <>
                            <ul className="divide-y divide-border md:hidden">
                                {alunos.data.map((aluno) => (
                                    <li key={aluno.id} className="flex flex-col gap-3 p-4">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex min-w-0 items-center gap-3">
                                                <div
                                                    className={cn(
                                                        'flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white',
                                                        corAvatar(aluno.name),
                                                    )}
                                                >
                                                    {inicial(aluno.name)}
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="truncate font-medium text-foreground">{aluno.name}</p>
                                                    <p className="text-xs text-muted-foreground">ID {aluno.id}</p>
                                                    <p className="text-xs text-muted-foreground">Plano {aluno.plano}</p>
                                                    <p className="text-xs text-muted-foreground">Categoria {aluno.categoria}</p>
                                                    <p className="text-xs text-muted-foreground">Vencimento {aluno.vencimento}</p>
                                                    <p className="text-xs text-muted-foreground">Pagamento {aluno.pagamento}</p>
                                                    <p className="text-xs text-muted-foreground">Troca {aluno.data_troca}</p>
                                                </div>
                                            </div>
                                            <div className="flex shrink-0 flex-col items-end gap-1">
                                                <Situacao ativo={aluno.ativo} />
                                                <StatusTroca precisaTrocar={aluno.precisa_trocar} />
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-2">
                                            <Button asChild size="sm" variant="outline" className="w-full">
                                                <Link href={`/professor/${aluno.id}/aluno`}>Abrir</Link>
                                            </Button>
                                            {aluno.ativo ? (
                                                <Button size="sm" variant="destructive" className="w-full" onClick={() => setAcao({ tipo: 'inativar', id: aluno.id, nome: aluno.name })}>
                                                    Inativar
                                                </Button>
                                            ) : (
                                                <Button size="sm" variant="outline" className="w-full" onClick={() => setAcao({ tipo: 'reativar', id: aluno.id, nome: aluno.name })}>
                                                    Reativar
                                                </Button>
                                            )}  
                                        </div>
                                    </li>
                                ))}
                            </ul>

                            <div className="hidden overflow-x-auto md:block">
                                <table className="w-full text-left text-sm">
                                    <thead className="border-b border-border bg-muted/50 text-muted-foreground">
                                        <tr>
                                            <th className="px-4 py-3 font-medium">Aluno</th>
                                            <th className="px-4 py-3 font-medium">Plano</th>
                                            <th className="px-4 py-3 font-medium">Categoria</th>
                                            <th className="px-4 py-3 font-medium">Vencimento</th>
                                            <th className="px-4 py-3 font-medium">Pagamento</th>
                                            <th className="px-4 py-3 font-medium">Situação</th>
                                            <th className="px-4 py-3 font-medium">Data de troca</th>
                                            <th className="px-4 py-3 font-medium">Status</th>
                                            <th className="px-4 py-3 font-medium">Ações</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {alunos.data.map((aluno) => (
                                            <tr key={aluno.id} className="border-b border-border last:border-0">
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center gap-3">
                                                        <div
                                                            className={cn(
                                                                'flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white',
                                                                corAvatar(aluno.name),
                                                            )}
                                                        >
                                                            {inicial(aluno.name)}
                                                        </div>
                                                        <div className="min-w-0">
                                                            <p className="font-medium text-foreground">{aluno.name}</p>
                                                            <p className="text-xs text-muted-foreground">ID {aluno.id}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 text-foreground">{aluno.plano}</td>
                                                <td className="px-4 py-3 text-foreground">{aluno.categoria}</td>
                                                <td className="px-4 py-3 text-foreground">{aluno.vencimento}</td>
                                                <td className="px-4 py-3 text-foreground">{aluno.pagamento}</td>
                                                <td className="px-4 py-3">
                                                    <Situacao ativo={aluno.ativo} />
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 text-foreground">{aluno.data_troca}</td>
                                                <td className="px-4 py-3">
                                                    <StatusTroca precisaTrocar={aluno.precisa_trocar} />
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="flex gap-2">
                                                        <Button asChild size="sm" variant="outline">
                                                            <Link href={`/professor/${aluno.id}/aluno`}>Abrir</Link>
                                                        </Button>
                                                        {aluno.ativo ? (
                                                            <Button size="sm" variant="destructive" onClick={() => setAcao({ tipo: 'inativar', id: aluno.id, nome: aluno.name })}>
                                                                Inativar
                                                            </Button>
                                                        ) : (
                                                            <Button size="sm" variant="outline" onClick={() => setAcao({ tipo: 'reativar', id: aluno.id, nome: aluno.name })}>
                                                                Reativar
                                                            </Button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    )}

                    {alunos.links.length > 3 ? (
                        <nav className="flex flex-wrap gap-2 border-t border-border px-4 py-3">
                            {alunos.links.map((link, index) => {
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
            <ConfirmDialog
                aberto={acao !== null}
                titulo={acao?.tipo === 'reativar' ? 'Reativar aluno' : 'Inativar aluno'}
                descricao={
                    acao?.tipo === 'reativar'
                        ? `Reativar ${acao.nome}?`
                        : `Inativar ${acao?.nome ?? ''}? O cadastro e os treinos permanecem.`
                }
                rotuloConfirmar={acao?.tipo === 'reativar' ? 'Reativar' : 'Inativar'}
                destrutivo={acao?.tipo !== 'reativar'}
                onConfirmar={confirmarAcao}
                onFechar={fecharAcao}
            />
        </>
    );
}

Index.layout = (page: ReactNode) => <AppLayout>{page}</AppLayout>;
