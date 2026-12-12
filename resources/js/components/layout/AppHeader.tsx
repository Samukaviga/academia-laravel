import { Link, router, usePage } from '@inertiajs/react';
import { Bell, Check, KeyRound, LogOut, Menu, Moon, Sun } from 'lucide-react';
import { useState } from 'react';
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
import type { SharedProps } from '@/types';

function initials(name: string): string {
    return name
        .split(' ')
        .filter(Boolean)
        .map((part) => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();
}

export function AppHeader() {
    const { collapsed, isMobile, mobileOpen, setMobileOpen } = useSidebar();
    const { auth, alertasTroca = [] } = usePage<SharedProps>().props;
    const { theme, setTheme } = useTheme();
    const user = auth.user;
    const [loggingOut, setLoggingOut] = useState(false);
    const totalAlertas = alertasTroca.length;

    const logout = () => {
        setLoggingOut(true);
        router.post('/logout', {}, { onFinish: () => setLoggingOut(false) });
    };

    return (
        <header
            className={cn(
                'fixed right-0 top-0 z-30 flex h-16 items-center border-b border-border bg-background/95 backdrop-blur transition-all duration-300',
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
                            aria-label={totalAlertas > 0 ? `Notificações, ${totalAlertas} alertas de troca` : 'Notificações'}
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
                        <DropdownMenuLabel>Notificações</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        {totalAlertas === 0 ? (
                            <div className="px-2 py-4 text-center text-sm text-muted-foreground">
                                Nenhuma notificação.
                            </div>
                        ) : (
                            <div className="max-h-80 overflow-y-auto">
                                {alertasTroca.map((alerta) => (
                                    <DropdownMenuItem key={alerta.id} asChild>
                                        <Link href={`/professor/${alerta.id}/aluno`} className="cursor-pointer flex-col items-start gap-0.5">
                                            <span className="w-full truncate font-medium">{alerta.nome}</span>
                                            <span className="text-xs font-normal text-muted-foreground">
                                                Troca {alerta.data_troca} · {alerta.rotulo}
                                            </span>
                                        </Link>
                                    </DropdownMenuItem>
                                ))}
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
