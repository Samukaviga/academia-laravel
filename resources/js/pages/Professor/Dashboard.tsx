import { Head, Link, router } from '@inertiajs/react';
import {
    CalendarClock,
    ClipboardList,
    Dumbbell,
    Layers,
    MessageCircle,
    Settings,
    Users,
    Wallet,
    type LucideIcon,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import AppLayout from '@/Layouts/AppLayout';
import { cn } from '@/lib/utils';

type ContagemAlunos = {
    total: number;
    ativos: number;
    inativos: number;
};

type ItemAtrasado = {
    id: number;
    nome: string;
    vencimento: string;
};

type ItemTroca = {
    id: number;
    nome: string;
    data_troca: string;
    situacao: string;
    rotulo: string;
};

type ItemAvaliacao = {
    id: number;
    aluno_id: number;
    nome: string;
    data: string;
    data_exibicao: string;
    hora_inicio: string;
    hora_fim: string;
};

type Props = {
    modulos: {
        alunos: ContagemAlunos;
        exercicios: ContagemAlunos;
        agrupamentos: { exercicios: number };
        avaliacoes: { futuras: number };
        canais: { preenchidos: number; total: number };
        mensalidade: { valor: string };
    };
    financeiro: {
        competencia: string;
        rotulo: string;
        mes_atual: boolean;
        sem_registro: boolean;
        meses: { valor: string; rotulo: string }[];
        valor: string;
        pagos: number;
        devendo: number | null;
        atrasados: number | null;
        previsto: string;
        recebido: string;
        em_aberto: string;
        lista: ItemAtrasado[];
        lista_total: number;
    };
    trocas: {
        precisa: number;
        em_dia: number;
        lista: ItemTroca[];
        lista_total: number;
    };
    avaliacoes: {
        hoje: number;
        futuras: number;
        lista: ItemAvaliacao[];
        lista_total: number;
    };
};

function numero(valor: number | null): string {
    return valor === null ? '—' : valor.toLocaleString('pt-BR');
}

function contagem(valor: number, singular: string, plural: string): string {
    return `${numero(valor)} ${valor === 1 ? singular : plural}`;
}

function CartaoModulo({
    href,
    titulo,
    icon: Icon,
    children,
}: {
    href: string;
    titulo: string;
    icon: LucideIcon;
    children: ReactNode;
}) {
    return (
        <Link
            href={href}
            className="flex items-start gap-3 rounded-xl border border-border bg-card p-4 shadow-sm transition-colors hover:bg-accent/40"
        >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon className="h-5 w-5" />
            </span>
            <span className="min-w-0">
                <span className="block text-sm font-medium text-foreground">{titulo}</span>
                <span className="mt-1 block text-sm text-muted-foreground">{children}</span>
            </span>
        </Link>
    );
}

function Numero({ rotulo, valor, tom }: { rotulo: string; valor: string; tom?: string }) {
    return (
        <div className="rounded-xl border border-border bg-muted/40 p-3">
            <p className="text-xs text-muted-foreground">{rotulo}</p>
            <p className={cn('mt-1 text-xl font-bold tabular-nums text-foreground', tom)}>{valor}</p>
        </div>
    );
}

function Secao({
    titulo,
    acao,
    children,
}: {
    titulo: string;
    acao?: ReactNode;
    children: ReactNode;
}) {
    return (
        <section className="rounded-xl border border-border bg-card p-4 shadow-sm sm:p-5">
            <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="text-base font-semibold text-foreground">{titulo}</h2>
                {acao}
            </div>
            {children}
        </section>
    );
}

function ListaVazia({ texto }: { texto: string }) {
    return <p className="text-sm text-muted-foreground">{texto}</p>;
}

export default function Dashboard({ modulos, financeiro, trocas, avaliacoes }: Props) {
    return (
        <>
            <Head title="Dashboard" />
            <div className="space-y-6">
                <PageHeader
                    title="Dashboard"
                    description="Resumo da academia: alunos, mensalidade do mês, trocas de treino, avaliações físicas e canais."
                    titleClassName="font-bold"
                />

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    <CartaoModulo href="/professor/alunos" titulo="Alunos" icon={Users}>
                        {numero(modulos.alunos.total)} no total · {contagem(modulos.alunos.ativos, 'ativo', 'ativos')} ·{' '}
                        {contagem(modulos.alunos.inativos, 'inativo', 'inativos')}
                    </CartaoModulo>
                    <CartaoModulo href="/professor/exercicio" titulo="Exercícios" icon={Dumbbell}>
                        {numero(modulos.exercicios.total)} no total · {contagem(modulos.exercicios.ativos, 'ativo', 'ativos')} ·{' '}
                        {contagem(modulos.exercicios.inativos, 'inativo', 'inativos')}
                    </CartaoModulo>
                    <CartaoModulo href="/professor/agrupamentos" titulo="Agrupamentos" icon={Layers}>
                        {numero(modulos.agrupamentos.exercicios)} exercícios nos modelos A, B, C e D
                    </CartaoModulo>
                    <CartaoModulo href="/professor/avaliacao-fisica" titulo="Avaliação física" icon={ClipboardList}>
                        {contagem(modulos.avaliacoes.futuras, 'agendamento futuro', 'agendamentos futuros')}
                    </CartaoModulo>
                    <CartaoModulo href="/professor/canais" titulo="Canais" icon={MessageCircle}>
                        {modulos.canais.preenchidos} de {modulos.canais.total} canais
                    </CartaoModulo>
                    <CartaoModulo href="/professor/configuracoes" titulo="Configurações" icon={Settings}>
                        Mensalidade {modulos.mensalidade.valor}
                    </CartaoModulo>
                </div>

                <Secao
                    titulo="Financeiro do mês"
                    acao={
                        <div className="flex flex-wrap items-end gap-3">
                            <div className="min-w-[11rem]">
                                <Label htmlFor="mes-financeiro" className="text-xs font-medium text-muted-foreground">
                                    Mês
                                </Label>
                                <Select
                                    id="mes-financeiro"
                                    value={financeiro.competencia}
                                    className="mt-1.5"
                                    onChange={(event) => {
                                        const mes = event.target.value;
                                        router.get(
                                            '/professor',
                                            mes === financeiro.meses[0]?.valor ? {} : { mes },
                                            {
                                                only: ['financeiro'],
                                                preserveState: true,
                                                preserveScroll: true,
                                                replace: true,
                                            },
                                        );
                                    }}
                                >
                                    {financeiro.meses.map((mes) => (
                                        <option key={mes.valor} value={mes.valor}>
                                            {mes.rotulo}
                                        </option>
                                    ))}
                                </Select>
                            </div>
                            {financeiro.mes_atual ? (
                                <div className="flex flex-wrap gap-3 pb-2 text-sm">
                                    <Link
                                        href="/professor/alunos?situacao=ativos&categoria=academia&pagamento=pago"
                                        className="text-primary underline-offset-4 hover:underline"
                                    >
                                        Ver pagos
                                    </Link>
                                    <Link
                                        href="/professor/alunos?situacao=ativos&categoria=academia&pagamento=devendo"
                                        className="text-primary underline-offset-4 hover:underline"
                                    >
                                        Ver devendo
                                    </Link>
                                </div>
                            ) : null}
                        </div>
                    }
                >
                    {financeiro.sem_registro ? (
                        <ListaVazia texto="Nenhum registro de mensalidade neste mês." />
                    ) : (
                        <>
                            <div className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
                                <Wallet className="h-4 w-4" />
                                Valor da mensalidade: <span className="font-medium text-foreground">{financeiro.valor}</span>
                            </div>
                            <p className="mb-4 text-xs text-muted-foreground">
                                {financeiro.mes_atual
                                    ? `${financeiro.rotulo}. Os números usam o pagamento gravado hoje e os alunos ativos da academia.`
                                    : `${financeiro.rotulo}. Pagamentos gravados neste mês.`}
                            </p>
                            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
                                <Numero rotulo="Pagos" valor={numero(financeiro.pagos)} tom="text-success" />
                                <Numero rotulo="Devendo" valor={numero(financeiro.devendo)} tom="text-amber-600 dark:text-amber-400" />
                                <Numero rotulo="Atrasados" valor={numero(financeiro.atrasados)} tom="text-destructive" />
                                <Numero rotulo="Previsto" valor={financeiro.previsto} />
                                <Numero rotulo="Recebido" valor={financeiro.recebido} />
                                <Numero rotulo="Em aberto" valor={financeiro.em_aberto} />
                            </div>
                            <div className="mt-4">
                                <p className="mb-2 text-sm font-medium text-foreground">
                                    {financeiro.mes_atual ? 'Mensalidades atrasadas' : 'Mensalidades pagas'}
                                </p>
                                {financeiro.lista.length === 0 ? (
                                    <ListaVazia texto={financeiro.mes_atual ? 'Nenhuma mensalidade atrasada.' : 'Nenhum pagamento neste mês.'} />
                                ) : (
                                    <ul className="divide-y divide-border rounded-lg border border-border">
                                        {financeiro.lista.map((item) => (
                                            <li key={item.id}>
                                                <Link
                                                    href={`/professor/${item.id}/aluno`}
                                                    className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm hover:bg-accent/40"
                                                >
                                                    <span className="truncate font-medium text-foreground">{item.nome}</span>
                                                    {item.vencimento ? (
                                                        <span className="shrink-0 text-muted-foreground">{item.vencimento}</span>
                                                    ) : null}
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                                {financeiro.lista_total > financeiro.lista.length ? (
                                    <p className="mt-2 text-xs text-muted-foreground">
                                        {financeiro.mes_atual
                                            ? `Mostrando ${financeiro.lista.length} de ${financeiro.lista_total}. Abra a ficha pelo sino ou pela lista de alunos.`
                                            : `Mostrando ${financeiro.lista.length} de ${financeiro.lista_total}.`}
                                    </p>
                                ) : null}
                            </div>
                        </>
                    )}
                </Secao>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Secao
                        titulo="Trocas de treino"
                        acao={
                            <Link
                                href="/professor/alunos?situacao=ativos&troca=precisa"
                                className="text-sm text-primary underline-offset-4 hover:underline"
                            >
                                Ver quem precisa trocar
                            </Link>
                        }
                    >
                        <div className="mb-4 grid grid-cols-2 gap-3">
                            <Numero rotulo="Precisa trocar" valor={numero(trocas.precisa)} tom="text-amber-600 dark:text-amber-400" />
                            <Numero rotulo="Em dia" valor={numero(trocas.em_dia)} tom="text-success" />
                        </div>
                        {trocas.lista.length === 0 ? (
                            <ListaVazia texto="Nenhuma troca nesta janela." />
                        ) : (
                            <ul className="divide-y divide-border rounded-lg border border-border">
                                {trocas.lista.map((item) => (
                                    <li key={item.id}>
                                        <Link
                                            href={`/professor/${item.id}/aluno`}
                                            className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm hover:bg-accent/40"
                                        >
                                            <span className="min-w-0">
                                                <span className="block truncate font-medium text-foreground">{item.nome}</span>
                                                <span className="text-xs text-muted-foreground">{item.data_troca}</span>
                                            </span>
                                            <span className="inline-flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
                                                <CalendarClock className="h-3.5 w-3.5" />
                                                {item.rotulo}
                                            </span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        )}
                        {trocas.lista_total > trocas.lista.length ? (
                            <p className="mt-2 text-xs text-muted-foreground">
                                Mostrando {trocas.lista.length} de {trocas.lista_total}.
                            </p>
                        ) : null}
                    </Secao>

                    <Secao
                        titulo="Avaliações físicas"
                        acao={
                            <Link
                                href="/professor/avaliacao-fisica"
                                className="text-sm text-primary underline-offset-4 hover:underline"
                            >
                                Abrir agenda
                            </Link>
                        }
                    >
                        <div className="mb-4 grid grid-cols-2 gap-3">
                            <Numero rotulo="Hoje" valor={numero(avaliacoes.hoje)} />
                            <Numero rotulo="Futuras" valor={numero(avaliacoes.futuras)} />
                        </div>
                        {avaliacoes.lista.length === 0 ? (
                            <ListaVazia texto="Nenhuma avaliação futura." />
                        ) : (
                            <ul className="divide-y divide-border rounded-lg border border-border">
                                {avaliacoes.lista.map((item) => (
                                    <li key={item.id}>
                                        <Link
                                            href={`/professor/avaliacao-fisica?data=${item.data}`}
                                            className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm hover:bg-accent/40"
                                        >
                                            <span className="min-w-0">
                                                <span className="block truncate font-medium text-foreground">{item.nome}</span>
                                                <span className="text-xs text-muted-foreground">{item.data_exibicao}</span>
                                            </span>
                                            <span className="shrink-0 text-muted-foreground">
                                                {item.hora_inicio}–{item.hora_fim}
                                            </span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        )}
                        {avaliacoes.lista_total > avaliacoes.lista.length ? (
                            <p className="mt-2 text-xs text-muted-foreground">
                                Mostrando {avaliacoes.lista.length} de {avaliacoes.lista_total}.
                            </p>
                        ) : null}
                    </Secao>
                </div>
            </div>
        </>
    );
}

Dashboard.layout = (page: ReactNode) => <AppLayout>{page}</AppLayout>;
