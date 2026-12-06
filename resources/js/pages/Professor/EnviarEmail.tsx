import { Head, useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
                <PageHeader title="Enviar e-mail" description="A mensagem abre a prévia do e-mail." />

                <form onSubmit={submit} className="mt-6 space-y-4 rounded-xl border border-border bg-card p-6 shadow-sm">
                    <div>
                        <Label htmlFor="mensagem">Mensagem</Label>
                        <Textarea
                            id="mensagem"
                            value={form.data.mensagem}
                            rows={4}
                            placeholder="Digite sua mensagem aqui..."
                            onChange={(event) => form.setData('mensagem', event.target.value)}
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
