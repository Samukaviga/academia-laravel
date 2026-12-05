import { Head, useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/Layouts/AppLayout';

export default function EnviarEmail() {
    const form = useForm<{ mensagem: string; imagem: File | null }>({
        mensagem: '',
        imagem: null,
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post('/enviarEmail', { forceFormData: true });
    };

    return (
        <>
            <Head title="Enviar e-mail" />
            <div className="mx-auto max-w-3xl">
                <h1 className="text-2xl font-semibold tracking-tight text-foreground">Enviar e-mail</h1>
                <p className="mt-1 text-sm text-muted-foreground">A mensagem abre a prévia do e-mail.</p>

                <form onSubmit={submit} className="mt-6 space-y-4 rounded-xl border border-border bg-card p-6 shadow-sm">
                    <div>
                        <Label htmlFor="mensagem">Mensagem</Label>
                        <textarea
                            id="mensagem"
                            value={form.data.mensagem}
                            rows={4}
                            placeholder="Digite sua mensagem aqui..."
                            onChange={(event) => form.setData('mensagem', event.target.value)}
                            className="mt-1 flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        />
                    </div>
                    <div>
                        <Label htmlFor="imagem">Imagem</Label>
                        <Input
                            id="imagem"
                            type="file"
                            accept="image/jpeg,image/png,image/jpg"
                            className="mt-1"
                            onChange={(event) => form.setData('imagem', event.target.files?.[0] ?? null)}
                        />
                    </div>
                    <Button type="submit" disabled={form.processing}>
                        Enviar
                    </Button>
                </form>
            </div>
        </>
    );
}

EnviarEmail.layout = (page: ReactNode) => <AppLayout>{page}</AppLayout>;
