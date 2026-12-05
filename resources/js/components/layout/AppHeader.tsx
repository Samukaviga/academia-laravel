import { Link, router, usePage } from '@inertiajs/react';
import { KeyRound, LogOut } from 'lucide-react';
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
    const { collapsed } = useSidebar();
    const { auth } = usePage<SharedProps>().props;
    const user = auth.user;
    const [loggingOut, setLoggingOut] = useState(false);

    const logout = () => {
        setLoggingOut(true);
        router.post('/logout', {}, { onFinish: () => setLoggingOut(false) });
    };

    return (
        <header
            className={cn(
                'fixed right-0 top-0 z-30 flex h-16 items-center justify-end border-b border-border bg-background/95 px-6 backdrop-blur transition-all duration-300',
                collapsed ? 'left-[72px]' : 'left-[260px]',
            )}
        >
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
        </header>
    );
}
