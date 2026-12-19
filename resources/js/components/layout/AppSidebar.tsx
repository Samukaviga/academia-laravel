import { Link, usePage } from '@inertiajs/react';
import {
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    ClipboardList,
    Dumbbell,
    LayoutDashboard,
    LayoutGrid,
    ListChecks,
    Layers,
    MessageCircle,
    Settings,
    X,
    type LucideIcon,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useSidebar } from '@/contexts/SidebarContext';
import { cn } from '@/lib/utils';
import type { AuthUser, SharedProps } from '@/types';

type NavLinkItem = {
    kind: 'link';
    label: string;
    href: string;
    icon: LucideIcon;
    exact?: boolean;
};

type NavGroupItem = {
    kind: 'group';
    label: string;
    icon: LucideIcon;
    children: { label: string; href: string }[];
};

type NavItem = NavLinkItem | NavGroupItem;

function currentPath(url: string): string {
    const withoutQuery = url.split('?')[0] ?? url;
    const path = withoutQuery.startsWith('http') ? new URL(withoutQuery).pathname : withoutQuery;

    if (path.length > 1 && path.endsWith('/')) {
        return path.slice(0, -1);
    }

    return path;
}

function isActive(path: string, href: string, exact = false): boolean {
    if (exact) {
        return path === href;
    }

    return path === href || path.startsWith(`${href}/`);
}

function menuFor(user: AuthUser): NavItem[] {
    if (user.tipo_usuario === 1) {
        return [
            { kind: 'link', label: 'Dashboard', href: '/professor', icon: LayoutDashboard, exact: true },
            { kind: 'link', label: 'Alunos', href: '/professor/alunos', icon: LayoutGrid, exact: true },
            { kind: 'link', label: 'Exercícios', href: '/professor/exercicio', icon: Dumbbell, exact: true },
            { kind: 'link', label: 'Agrupamentos', href: '/professor/agrupamentos', icon: Layers, exact: true },
            { kind: 'link', label: 'Avaliação física', href: '/professor/avaliacao-fisica', icon: ClipboardList, exact: true },
            { kind: 'link', label: 'Canais', href: '/professor/canais', icon: MessageCircle, exact: true },
            { kind: 'link', label: 'Configurações', href: '/professor/configuracoes', icon: Settings, exact: true },
        ];
    }

    const treinos = [
        { label: 'Treino A', href: `/aluno/${user.id}/treino/A` },
        { label: 'Treino B', href: `/aluno/${user.id}/treino/B` },
        { label: 'Treino C', href: `/aluno/${user.id}/treino/C` },
    ];

    if (user.treino_adicional) {
        treinos.push({ label: 'Treino D', href: `/aluno/${user.id}/treino/D` });
    }

    return [
        { kind: 'link', label: 'Início', href: '/alunos', icon: LayoutGrid, exact: true },
        { kind: 'link', label: 'Avaliação física', href: '/alunos/avaliacao-fisica', icon: ClipboardList, exact: true },
        { kind: 'link', label: 'Canais', href: '/alunos/canais', icon: MessageCircle, exact: true },
        {
            kind: 'group',
            label: 'Treinos',
            icon: ListChecks,
            children: treinos,
        },
    ];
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

function NavAnchor({
    href,
    label,
    icon: Icon,
    active,
    compact,
}: {
    href: string;
    label: string;
    icon?: LucideIcon;
    active: boolean;
    compact: boolean;
}) {
    const { setMobileOpen } = useSidebar();
    const link = (
        <Link
            href={href}
            onClick={() => setMobileOpen(false)}
            className={cn(
                'group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200',
                active
                    ? 'sidebar-item-active bg-sidebar-accent text-sidebar-primary'
                    : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground',
                compact && 'justify-center px-2',
            )}
        >
            {Icon ? (
                <span
                    className={cn(
                        'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
                        active ? 'bg-primary/20 text-sidebar-primary' : 'text-sidebar-foreground/60',
                    )}
                >
                    <Icon className="h-5 w-5" />
                </span>
            ) : (
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-current opacity-60" />
            )}
            {!compact && <span className="truncate">{label}</span>}
        </Link>
    );

    if (!compact) {
        return link;
    }

    return (
        <Tooltip>
            <TooltipTrigger asChild>{link}</TooltipTrigger>
            <TooltipContent side="right">{label}</TooltipContent>
        </Tooltip>
    );
}

function NavGroup({ item, path, compact }: { item: NavGroupItem; path: string; compact: boolean }) {
    const { setCollapsed } = useSidebar();
    const childActive = item.children.some((child) => isActive(path, child.href));
    const [open, setOpen] = useState(childActive);
    const Icon = item.icon;

    useEffect(() => {
        if (childActive) {
            setOpen(true);
        }
    }, [childActive]);

    if (compact) {
        return (
            <Tooltip>
                <TooltipTrigger asChild>
                    <button
                        type="button"
                        aria-label={item.label}
                        onClick={() => {
                            setCollapsed(false);
                            setOpen(true);
                        }}
                        className={cn(
                            'flex w-full items-center justify-center rounded-lg px-2 py-2.5 text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground',
                            childActive && 'sidebar-item-active text-sidebar-primary',
                        )}
                    >
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg">
                            <Icon className="h-5 w-5" />
                        </span>
                    </button>
                </TooltipTrigger>
                <TooltipContent side="right">{item.label}</TooltipContent>
            </Tooltip>
        );
    }

    return (
        <div>
            <button
                type="button"
                onClick={() => setOpen((current) => !current)}
                className={cn(
                    'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground',
                    childActive && 'text-sidebar-primary',
                )}
                aria-expanded={open}
            >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sidebar-foreground/60">
                    <Icon className="h-5 w-5" />
                </span>
                <span className="flex-1 truncate text-left">{item.label}</span>
                <ChevronDown className={cn('h-4 w-4 transition-transform', open && 'rotate-180')} />
            </button>
            {open ? (
                <ul className="mt-1 space-y-1 pl-4">
                    {item.children.map((child) => (
                        <li key={child.href}>
                            <NavAnchor
                                href={child.href}
                                label={child.label}
                                active={isActive(path, child.href)}
                                compact={false}
                            />
                        </li>
                    ))}
                </ul>
            ) : null}
        </div>
    );
}

export function AppSidebar() {
    const { collapsed, setCollapsed, isMobile, mobileOpen, setMobileOpen } = useSidebar();
    const { auth } = usePage<SharedProps>().props;
    const path = currentPath(usePage().url);
    const user = auth.user;
    const items = user ? menuFor(user) : [];
    const homeHref = user?.tipo_usuario === 1 ? '/professor' : '/alunos';
    const roleLabel = user?.tipo_usuario === 1 ? 'Professor' : 'Aluno';
    const compact = !isMobile && collapsed;
    const drawerOpen = !isMobile || mobileOpen;
    const closeRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (!isMobile || !mobileOpen) {
            return;
        }

        closeRef.current?.focus();

        const onKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setMobileOpen(false);
            }
        };

        window.addEventListener('keydown', onKey);

        return () => window.removeEventListener('keydown', onKey);
    }, [isMobile, mobileOpen, setMobileOpen]);

    return (
        <>
            {isMobile && mobileOpen ? (
                <button
                    type="button"
                    aria-label="Fechar menu"
                    className="fixed inset-0 z-40 bg-foreground/40"
                    onClick={() => setMobileOpen(false)}
                />
            ) : null}
        <aside
            id="app-sidebar"
            inert={isMobile && !mobileOpen ? true : undefined}
            aria-hidden={isMobile && !mobileOpen}
            className={cn(
                'fixed left-0 top-0 z-50 flex h-dvh w-[260px] flex-col bg-sidebar pt-[env(safe-area-inset-top)] transition-transform duration-300',
                !isMobile && 'z-40 transition-all',
                compact && 'w-[72px]',
                drawerOpen ? 'translate-x-0' : '-translate-x-full',
                isMobile && mobileOpen && 'shadow-2xl',
            )}
        >
            <div
                className={cn(
                    'flex h-16 items-center border-b border-sidebar-border px-4',
                    compact ? 'justify-center' : 'justify-between',
                )}
            >
                <Link href={homeHref} onClick={() => setMobileOpen(false)} className="flex min-w-0 items-center">
                    <img
                        src="/logo/logo-academia.png"
                        alt="Academia"
                        className={cn('object-contain', compact ? 'h-10 w-10 rounded-md' : 'h-10 w-auto max-w-[150px]')}
                    />
                </Link>
                {!compact && (
                    <button
                        ref={closeRef}
                        type="button"
                        onClick={() => (isMobile ? setMobileOpen(false) : setCollapsed(true))}
                        aria-label={isMobile ? 'Fechar menu' : 'Recolher menu'}
                        className="rounded-lg p-2 text-sidebar-muted transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
                    >
                        {isMobile ? <X className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
                    </button>
                )}
            </div>

            <nav className="flex-1 overflow-y-auto p-3">
                {!compact && (
                    <p className="px-3 pb-2 pt-1 text-[11px] font-semibold uppercase tracking-wider text-sidebar-muted">
                        {roleLabel}
                    </p>
                )}
                <ul className="space-y-1">
                    {items.map((item) => (
                        <li key={item.kind === 'link' ? item.href : item.label}>
                            {item.kind === 'link' ? (
                                <NavAnchor
                                    href={item.href}
                                    label={item.label}
                                    icon={item.icon}
                                    active={isActive(path, item.href, item.exact)}
                                    compact={compact}
                                />
                            ) : (
                                <NavGroup item={item} path={path} compact={compact} />
                            )}
                        </li>
                    ))}
                </ul>
            </nav>

            {compact ? (
                <div className="border-t border-sidebar-border p-3">
                    <button
                        type="button"
                        onClick={() => setCollapsed(false)}
                        aria-label="Expandir menu"
                        className="flex w-full items-center justify-center rounded-lg p-2.5 text-sidebar-muted transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
                    >
                        <ChevronRight className="h-5 w-5" />
                    </button>
                </div>
            ) : (
                <div className="border-t border-sidebar-border p-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                            {user ? initials(user.name) : '?'}
                        </div>
                        <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-sidebar-foreground">{user?.name ?? 'Usuário'}</p>
                            <p className="truncate text-xs text-sidebar-muted">{roleLabel}</p>
                        </div>
                    </div>
                </div>
            )}
        </aside>
        </>
    );
}
