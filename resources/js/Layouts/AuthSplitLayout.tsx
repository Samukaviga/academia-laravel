import { Head } from '@inertiajs/react';
import { useState, type ReactNode } from 'react';
import { PwaAvisos } from '@/components/pwa/PwaAvisos';

const FOTO_LOGIN = '/img/fundo-login.jpg';

export const authFieldClass =
    'h-11 bg-background/90 transition-shadow focus-visible:shadow-[0_0_0_3px_hsl(var(--primary)/0.15)]';

export const authLabelClass = 'text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground';

export const authButtonClass =
    'h-11 w-full bg-gradient-to-br from-primary to-secondary text-sm font-semibold text-primary-foreground shadow-md hover:from-primary-hover hover:to-secondary';

export default function AuthSplitLayout({
    title,
    heading,
    description,
    children,
}: {
    title: string;
    heading: string;
    description?: string;
    children: ReactNode;
}) {
    const [mostrarFoto, setMostrarFoto] = useState(true);

    return (
        <>
            <Head title={title} />
            <div className="flex min-h-screen bg-background text-foreground">
                <div className="sticky top-0 hidden h-screen min-w-0 flex-[1.8] overflow-hidden bg-sidebar lg:block">
                    {mostrarFoto ? (
                        <img
                            src={FOTO_LOGIN}
                            alt="Academia"
                            className="h-full w-full scale-105 object-cover blur-sm"
                            onError={() => setMostrarFoto(false)}
                        />
                    ) : null}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/55 via-black/45 to-black/10" />

                    <div className="pointer-events-none absolute inset-0 flex flex-col justify-between px-12 py-10 text-white">
                        <div className="flex items-center gap-2">
                            <div className="rounded-lg bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em]">
                                Academia
                            </div>
                        </div>

                        <div className="max-w-xl space-y-4">
                            <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">
                                Treinos, fichas e acompanhamento em um só lugar.
                            </h1>
                            <p className="max-w-md text-sm text-white/80 md:text-base">
                                Acompanhe a ficha e registre a evolução de cada sessão.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-4 text-xs text-white/65 md:text-sm">
                            <div className="rounded-full bg-black/40 px-4 py-1">• Treinos</div>
                            <div className="rounded-full bg-black/40 px-4 py-1">• Fichas</div>
                            <div className="rounded-full bg-black/40 px-4 py-1">• Acompanhamento</div>
                            <div className="rounded-full bg-black/40 px-4 py-1">• Avaliações Físicas</div>
                        </div>
                    </div>
                </div>

                <div className="relative flex min-h-screen min-w-0 flex-1 flex-col bg-gradient-to-b from-background to-muted">
                    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,hsl(var(--primary)/0.22),transparent_55%)]" />

                    <div className="relative z-10 m-auto w-full max-w-md px-4 py-10 sm:px-8">
                        <div className="w-full rounded-2xl border border-white/5 bg-background/80 p-8 shadow-xl backdrop-blur-2xl lg:p-10">
                            <div className="mb-8 space-y-6 text-left">
                                <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                                    <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                                    Acesso seguro
                                </div>
                                <div className="flex flex-col items-center gap-5">
                                    <img
                                        src="/logo/logo-academia.png"
                                        alt="Academia"
                                        className="h-20 w-auto object-contain sm:h-28 md:h-32"
                                    />
                                    <div className="w-full space-y-2">
                                        <h2 className="text-left text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                                            {heading}
                                        </h2>
                                        {description ? (
                                            <p className="text-sm text-muted-foreground">{description}</p>
                                        ) : null}
                                    </div>
                                </div>
                            </div>

                            <div className="mb-5 empty:mb-0">
                                <PwaAvisos />
                            </div>

                            {children}

                            <div className="mt-6 border-t border-border/60 pt-4 text-[0.7rem] text-muted-foreground">
                                © {new Date().getFullYear()} Academia. Todos os direitos reservados.
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
