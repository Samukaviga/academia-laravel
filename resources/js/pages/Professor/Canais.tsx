import { Head, useForm } from '@inertiajs/react';
import { Globe, Mail, MessageCircle, Phone, Share2, type LucideIcon } from 'lucide-react';
import type { FormEvent, ReactNode } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { InputError } from '@/components/ui/input-error';
import { Label } from '@/components/ui/label';
import AppLayout from '@/Layouts/AppLayout';
import { mascaraTelefone } from '@/lib/mascaraTelefone';

type CanaisValores = {
    whatsapp: string;
    telefone: string;
    email: string;
    instagram: string;
    facebook: string;
    tiktok: string;
    youtube: string;
    site: string;
};

type Props = {
    canais: CanaisValores;
};

type Campo = {
    id: keyof CanaisValores;
    rotulo: string;
    dica: string;
    telefone?: boolean;
};

const contato: Campo[] = [
    { id: 'whatsapp', rotulo: 'WhatsApp', dica: 'DDD e número. A máscara completa sozinha.', telefone: true },
    { id: 'telefone', rotulo: 'Telefone', dica: 'DDD e número. A máscara completa sozinha.', telefone: true },
    { id: 'email', rotulo: 'E-mail', dica: 'E-mail oficial da academia.' },
];

const redes: Campo[] = [
    { id: 'instagram', rotulo: 'Instagram', dica: 'URL com http ou https.' },
    { id: 'facebook', rotulo: 'Facebook', dica: 'URL com http ou https.' },
    { id: 'tiktok', rotulo: 'TikTok', dica: 'URL com http ou https.' },
    { id: 'youtube', rotulo: 'YouTube', dica: 'URL com http ou https.' },
    { id: 'site', rotulo: 'Site', dica: 'URL com http ou https.' },
];

function Grupo({
    titulo,
    descricao,
    icon: Icon,
    campos,
    valores,
    erros,
    onChange,
}: {
    titulo: string;
    descricao: string;
    icon: LucideIcon;
    campos: Campo[];
    valores: CanaisValores;
    erros: Partial<Record<keyof CanaisValores, string>>;
    onChange: (campo: keyof CanaisValores, valor: string) => void;
}) {
    return (
        <section className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
            <header className="flex items-center gap-3 border-b border-border bg-muted/50 px-4 py-3 md:px-6">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                    <h2 className="font-semibold text-foreground">{titulo}</h2>
                    <p className="text-xs text-muted-foreground">{descricao}</p>
                </div>
            </header>
            <div className="grid gap-4 p-4 md:grid-cols-2 md:p-6">
                {campos.map((campo) => (
                    <div key={campo.id}>
                        <Label htmlFor={campo.id}>{campo.rotulo}</Label>
                        <Input
                            id={campo.id}
                            type="text"
                            inputMode={campo.telefone ? 'numeric' : undefined}
                            autoComplete="off"
                            className="mt-1.5"
                            value={valores[campo.id]}
                            onChange={(event) =>
                                onChange(
                                    campo.id,
                                    campo.telefone ? mascaraTelefone(event.target.value) : event.target.value,
                                )
                            }
                        />
                        <p className="mt-1 text-xs text-muted-foreground">{campo.dica}</p>
                        <InputError message={erros[campo.id]} />
                    </div>
                ))}
            </div>
        </section>
    );
}

export default function Canais({ canais }: Props) {
    const form = useForm<CanaisValores>({
        whatsapp: mascaraTelefone(canais.whatsapp ?? ''),
        telefone: mascaraTelefone(canais.telefone ?? ''),
        email: canais.email ?? '',
        instagram: canais.instagram ?? '',
        facebook: canais.facebook ?? '',
        tiktok: canais.tiktok ?? '',
        youtube: canais.youtube ?? '',
        site: canais.site ?? '',
    });

    const salvar = (event: FormEvent) => {
        event.preventDefault();
        form.put('/professor/canais');
    };

    return (
        <>
            <Head title="Canais" />
            <div className="mx-auto max-w-4xl space-y-6">
                <PageHeader
                    title="Canais"
                    description="WhatsApp, telefone, e-mail e redes oficiais da academia. Campo vazio não aparece para o aluno."
                    titleClassName="font-bold"
                />

                <form onSubmit={salvar} className="space-y-6">
                    <Grupo
                        titulo="Contato"
                        descricao="Canais para o aluno falar com a academia."
                        icon={Phone}
                        campos={contato}
                        valores={form.data}
                        erros={form.errors}
                        onChange={(campo, valor) => form.setData(campo, valor)}
                    />
                    <Grupo
                        titulo="Redes sociais"
                        descricao="Perfis e site oficiais da academia."
                        icon={Share2}
                        campos={redes}
                        valores={form.data}
                        erros={form.errors}
                        onChange={(campo, valor) => form.setData(campo, valor)}
                    />

                    <div className="flex items-center gap-3">
                        <Button type="submit" disabled={form.processing}>
                            {form.processing ? 'Salvando...' : 'Salvar'}
                        </Button>
                        <p className="flex items-center gap-2 text-xs text-muted-foreground">
                            <MessageCircle className="h-3.5 w-3.5" />
                            <Mail className="h-3.5 w-3.5" />
                            <Globe className="h-3.5 w-3.5" />
                            O aluno vê só o que estiver preenchido.
                        </p>
                    </div>
                </form>
            </div>
        </>
    );
}

Canais.layout = (page: ReactNode) => <AppLayout>{page}</AppLayout>;
