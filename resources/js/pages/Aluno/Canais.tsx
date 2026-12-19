import { Head } from '@inertiajs/react';
import {
    Camera,
    Clapperboard,
    Globe,
    Mail,
    MessageCircle,
    Phone,
    Play,
    Users,
    type LucideIcon,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import AppLayout from '@/Layouts/AppLayout';

type Canal = {
    chave: string;
    rotulo: string;
    valor: string;
    href: string;
    externo: boolean;
};

type Props = {
    canais: Canal[];
};

const icones: Record<string, LucideIcon> = {
    whatsapp: MessageCircle,
    telefone: Phone,
    email: Mail,
    instagram: Camera,
    facebook: Users,
    tiktok: Clapperboard,
    youtube: Play,
    site: Globe,
};

export default function Canais({ canais }: Props) {
    return (
        <>
            <Head title="Canais" />
            <div className="mx-auto max-w-3xl space-y-6">
                <PageHeader
                    title="Canais"
                    description="Canais oficiais de comunicação e redes sociais da academia."
                    titleClassName="font-bold"
                />

                {canais.length === 0 ? (
                    <p className="rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground shadow-sm">
                        Nenhum canal disponível no momento.
                    </p>
                ) : (
                    <ul className="grid gap-3 sm:grid-cols-2">
                        {canais.map((canal) => {
                            const Icon = icones[canal.chave] ?? Globe;

                            return (
                                <li key={canal.chave}>
                                    <a
                                        href={canal.href}
                                        target={canal.externo ? '_blank' : undefined}
                                        rel={canal.externo ? 'noreferrer' : undefined}
                                        className="flex items-start gap-3 rounded-xl border border-border bg-card p-4 shadow-sm transition-colors hover:border-primary/40"
                                    >
                                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                            <Icon className="h-5 w-5" />
                                        </span>
                                        <span className="min-w-0">
                                            <span className="block text-sm font-medium text-foreground">{canal.rotulo}</span>
                                            <span className="mt-1 block break-all text-sm text-muted-foreground">{canal.valor}</span>
                                        </span>
                                    </a>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>
        </>
    );
}

Canais.layout = (page: ReactNode) => <AppLayout>{page}</AppLayout>;
