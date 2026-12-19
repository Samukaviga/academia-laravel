import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { AppHeader } from '@/components/layout/AppHeader';
import { AppSidebar } from '@/components/layout/AppSidebar';
import { PwaAvisos } from '@/components/pwa/PwaAvisos';
import { SidebarProvider, useSidebar } from '@/contexts/SidebarContext';
import { TooltipProvider } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import type { SharedProps } from '@/types';

function Shell({ children }: { children: ReactNode }) {
    const { collapsed, isMobile } = useSidebar();
    const { flash } = usePage<SharedProps>().props;
    const mensagem = typeof flash.mensagemSucesso === 'string' ? flash.mensagemSucesso : null;

    return (
        <div className="min-h-screen bg-background">
            <AppSidebar />
            <AppHeader />
            <main
                className={cn(
                    'min-h-screen pt-[calc(4rem+env(safe-area-inset-top))] transition-all duration-300',
                    isMobile ? 'pl-0' : collapsed ? 'pl-[72px]' : 'pl-[260px]',
                )}
            >
                <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:p-6">
                    <div className="mb-4 empty:mb-0">
                        <PwaAvisos />
                    </div>
                    {mensagem ? (
                        <div className="mb-4 rounded-lg border border-success/30 bg-success/10 px-4 py-3 text-sm text-foreground">
                            {mensagem}
                        </div>
                    ) : null}
                    {children}
                </div>
            </main>
        </div>
    );
}

export default function AppLayout({ children }: { children: ReactNode }) {
    return (
        <SidebarProvider>
            <TooltipProvider delayDuration={0}>
                <Shell>{children}</Shell>
            </TooltipProvider>
        </SidebarProvider>
    );
}
