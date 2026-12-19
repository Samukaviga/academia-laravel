import { Link, router, usePage } from '@inertiajs/react';
import { Bell, Check, KeyRound, LogOut, Menu, Moon, Sun, X } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useSidebar } from '@/contexts/SidebarContext';
import { useTheme } from '@/contexts/ThemeContext';
import { cn } from '@/lib/utils';
import { apagarInscricaoPush } from '@/lib/push';
import type { SharedProps } from '@/types';

function tokenCsrf(): string {
    const match = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/);

    return match ? decodeURIComponent(match[1]) : '';
}

function postSemNavegar(url: string): Promise<void> {
    return fetch(url, {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            'X-XSRF-TOKEN': tokenCsrf(),
        },
        body: '{}',
    }).then((resposta) => {
        if (!resposta.ok) {
            throw new Error('Não foi possível limpar a notificação.');
        }
    });
}

function initials(name: string): string {
    return name
        .split(' ')
        .filter(Boolean)
        .map((part) => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();
}

function SecaoNotificacao({
    titulo,
    acao,
    children,
}: {
    titulo: string;
    acao?: ReactNode;
    children: ReactNode;
}) {
    return (
        <section className="py-1">
            <div className="flex items-center justify-between gap-2 px-2 py-1">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{titulo}</h3>
                {acao}
            </div>
            {children}
        </section>
    );
}

export function AppHeader() {
    const { collapsed, isMobile, mobileOpen, setMobileOpen } = useSidebar();
    const {
        auth,
        alertasTroca = [],
        agendamentoAvaliacao = null,
        mensalidadeAtrasada = null,
        alertasMensalidade = [],
        alertasAvaliacao = [],
    } = usePage<SharedProps>().props;
    const { theme, setTheme } = useTheme();
    const user = auth.user;
    const ehAluno = user?.tipo_usuario === 0;
    const [loggingOut, setLoggingOut] = useState(false);
    const [ocultos, setOcultos] = useState<number[]>([]);
    const visiveis = alertasTroca.filter((alerta) => !ocultos.includes(alerta.id));
    const totalAlertas = ehAluno
        ? (agendamentoAvaliacao ? 1 : 0) + (mensalidadeAtrasada ? 1 : 0)
        : visiveis.length + alertasAvaliacao.length + alertasMensalidade.length;

    useEffect(() => {
        const ids = new Set(alertasTroca.map((alerta) => alerta.id));
        setOcultos((atual) => {
            if (atual.length === 0) {
                return atual;
            }

            const proximos = atual.filter((id) => ids.has(id));

            return proximos.length === atual.length ? atual : proximos;
        });
    }, [alertasTroca]);

    const limparUm = (id: number) => {
        setOcultos((atual) => (atual.includes(id) ? atual : [...atual, id]));
        postSemNavegar(`/professor/notificacoes/${id}/limpar`).catch(() => {
            setOcultos((atual) => atual.filter((item) => item !== id));
        });
    };

    const limparTudo = () => {
        const ids = visiveis.map((alerta) => alerta.id);
        setOcultos((atual) => [...new Set([...atual, ...ids])]);
        postSemNavegar('/professor/notificacoes/limpar').catch(() => {
            setOcultos((atual) => atual.filter((id) => !ids.includes(id)));
        });
    };

    const logout = () => {
        setLoggingOut(true);
        void apagarInscricaoPush().finally(() => {
            router.post('/logout', {}, { onFinish: () => setLoggingOut(false) });
        });
    };

    return (
        <header
            className={cn(
                'fixed right-0 top-0 z-30 flex h-[calc(4rem+env(safe-area-inset-top))] items-center border-b border-border bg-background/95 pt-[env(safe-area-inset-top)] backdrop-blur transition-all duration-300',
                isMobile ? 'left-0 justify-between px-3' : 'justify-end px-6',
                !isMobile && (collapsed ? 'left-[72px]' : 'left-[260px]'),
            )}
        >
            {isMobile ? (
                <button
                    type="button"
                    onClick={() => setMobileOpen(true)}
                    aria-label="Abrir menu"
                    aria-controls="app-sidebar"
                    aria-expanded={mobileOpen}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-accent"
                >
                    <Menu className="h-5 w-5" />
                </button>
            ) : null}
            <div className="flex items-center gap-2">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button
                            type="button"
                            className="relative rounded-lg p-2.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                            aria-label={
                                totalAlertas === 0
                                    ? 'Notificações'
                                    : `Notificações, ${totalAlertas} ${totalAlertas === 1 ? 'aviso' : 'avisos'}`
                            }
                        >
                            <Bell className="h-5 w-5" />
                            {totalAlertas > 0 ? (
                                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-semibold leading-none text-white">
                                    {totalAlertas > 99 ? '99+' : totalAlertas}
                                </span>
                            ) : null}
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-80">
                        <div className="px-2 py-1.5">
                            <span className="text-sm font-semibold">Notificações</span>
                        </div>
                        <DropdownMenuSeparator />
                        {totalAlertas === 0 ? (
                            <div className="px-2 py-4 text-center text-sm text-muted-foreground">
                                Nenhuma notificação.
                            </div>
                        ) : (
                            <div className="max-h-80 overflow-y-auto">
                                {ehAluno && agendamentoAvaliacao ? (
                                    <SecaoNotificacao titulo="Avaliação física">
                                        <Link
                                            href="/alunos/avaliacao-fisica"
                                            className="block cursor-pointer rounded-sm px-2 py-1.5 hover:bg-accent"
                                        >
                                            <span className="block truncate text-sm font-medium">
                                                {agendamentoAvaliacao.data_exibicao}
                                            </span>
                                            <span className="text-xs text-muted-foreground">
                                                {agendamentoAvaliacao.hora_inicio}–{agendamentoAvaliacao.hora_fim}
                                            </span>
                                        </Link>
                                    </SecaoNotificacao>
                                ) : null}
                                {ehAluno && mensalidadeAtrasada ? (
                                    <SecaoNotificacao titulo="Mensalidade">
                                        <div className="rounded-sm px-2 py-1.5">
                                            <span className="block truncate text-sm font-medium">Mensalidade atrasada</span>
                                            <span className="text-xs text-muted-foreground">
                                                Vencimento {mensalidadeAtrasada.vencimento}
                                            </span>
                                        </div>
                                    </SecaoNotificacao>
                                ) : null}
                                {!ehAluno && visiveis.length > 0 ? (
                                    <SecaoNotificacao
                                        titulo="Troca de treino"
                                        acao={
                                            <button
                                                type="button"
                                                className="text-xs font-medium text-muted-foreground hover:text-foreground"
                                                onClick={limparTudo}
                                            >
                                                Limpar tudo
                                            </button>
                                        }
                                    >
                                        {visiveis.map((alerta) => (
                                            <div key={`troca-${alerta.id}`} className="flex items-start gap-1 rounded-sm hover:bg-accent">
                                                <Link
                                                    href={`/professor/${alerta.id}/aluno`}
                                                    className="min-w-0 flex-1 cursor-pointer px-2 py-1.5"
                                                >
                                                    <span className="block truncate text-sm font-medium">{alerta.nome}</span>
                                                    <span className="text-xs text-muted-foreground">
                                                        Troca {alerta.data_troca} · {alerta.rotulo}
                                                    </span>
                                                </Link>
                                                <button
                                                    type="button"
                                                    className="mr-1 mt-1.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-background hover:text-foreground disabled:opacity-50"
                                                    aria-label={`Remover notificação de ${alerta.nome}`}
                                                    onClick={(event) => {
                                                        event.preventDefault();
                                                        event.stopPropagation();
                                                        limparUm(alerta.id);
                                                    }}
                                                >
                                                    <X className="h-3.5 w-3.5" />
                                                </button>
                                            </div>
                                        ))}
                                    </SecaoNotificacao>
                                ) : null}
                                {!ehAluno && alertasAvaliacao.length > 0 ? (
                                    <SecaoNotificacao titulo="Avaliação física">
                                        {alertasAvaliacao.map((alerta) => (
                                            <Link
                                                key={`avaliacao-${alerta.id}`}
                                                href={`/professor/avaliacao-fisica?data=${alerta.data}`}
                                                className="block cursor-pointer rounded-sm px-2 py-1.5 hover:bg-accent"
                                            >
                                                <span className="block truncate text-sm font-medium">{alerta.nome}</span>
                                                <span className="text-xs text-muted-foreground">
                                                    {alerta.data_exibicao} · {alerta.hora_inicio}–{alerta.hora_fim}
                                                </span>
                                            </Link>
                                        ))}
                                    </SecaoNotificacao>
                                ) : null}
                                {!ehAluno && alertasMensalidade.length > 0 ? (
                                    <SecaoNotificacao titulo="Mensalidade">
                                        {alertasMensalidade.map((alerta) => (
                                            <Link
                                                key={`mensalidade-${alerta.id}`}
                                                href={`/professor/${alerta.id}/aluno`}
                                                className="block cursor-pointer rounded-sm px-2 py-1.5 hover:bg-accent"
                                            >
                                                <span className="block truncate text-sm font-medium">{alerta.nome}</span>
                                                <span className="text-xs text-muted-foreground">
                                                    Mensalidade {alerta.vencimento} · Atrasada
                                                </span>
                                            </Link>
                                        ))}
                                    </SecaoNotificacao>
                                ) : null}
                            </div>
                        )}
                    </DropdownMenuContent>
                </DropdownMenu>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="ghost"
                            className="flex h-10 w-10 rounded-full bg-primary p-0 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
                            aria-label="Menu do usuário"
                        >
                            {user ? initials(user.name) : '?'}
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                        <DropdownMenuLabel>
                            <span className="block font-medium">{user?.name ?? 'Usuário'}</span>
                            <span className="block text-xs font-normal text-muted-foreground">{user?.email}</span>
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">Tema</DropdownMenuLabel>
                        <DropdownMenuItem onSelect={() => setTheme('light')}>
                            <Sun className="mr-2 h-4 w-4" />
                            Claro
                            {theme === 'light' ? <Check className="ml-auto h-4 w-4" /> : null}
                        </DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => setTheme('dark')}>
                            <Moon className="mr-2 h-4 w-4" />
                            Escuro
                            {theme === 'dark' ? <Check className="ml-auto h-4 w-4" /> : null}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild>
                            <Link href="/alterarSenha" className="cursor-pointer">
                                <KeyRound className="mr-2 h-4 w-4" />
                                Alterar senha
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={logout} disabled={loggingOut}>
                            <LogOut className="mr-2 h-4 w-4" />
                            {loggingOut ? 'Saindo...' : 'Sair'}
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </header>
    );
}
