import { Head, useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import { InputError } from '@/components/InputError';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/Layouts/AppLayout';

export default function AlterarSenha() {
    const form = useForm({
        old_password: '',
        new_password: '',
        confirm_new_password: '',
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post('/alterarSenha', {
            onSuccess: () => form.reset(),
        });
    };

    return (
        <>
            <Head title="Alterar senha" />
            <div className="mx-auto max-w-xl">
                <h1 className="text-2xl font-semibold tracking-tight text-foreground">Alterar senha</h1>
                <p className="mt-1 text-sm text-muted-foreground">A senha nova precisa ter pelo menos 4 caracteres.</p>

                <InputError message={(form.errors as { senha_atual?: string }).senha_atual} />

                <form onSubmit={submit} className="mt-6 space-y-4 rounded-xl border border-border bg-card p-6 shadow-sm">
                    <div>
                        <Label htmlFor="old_password">Senha atual</Label>
                        <Input
                            id="old_password"
                            type="password"
                            autoComplete="current-password"
                            value={form.data.old_password}
                            className="mt-1"
                            onChange={(event) => form.setData('old_password', event.target.value)}
                            required
                        />
                        <InputError message={form.errors.old_password} />
                    </div>

                    <div>
                        <Label htmlFor="new_password">Senha nova</Label>
                        <Input
                            id="new_password"
                            type="password"
                            autoComplete="new-password"
                            value={form.data.new_password}
                            className="mt-1"
                            onChange={(event) => form.setData('new_password', event.target.value)}
                            required
                        />
                        <InputError message={form.errors.new_password} />
                    </div>

                    <div>
                        <Label htmlFor="confirm_new_password">Confirmar senha</Label>
                        <Input
                            id="confirm_new_password"
                            type="password"
                            autoComplete="new-password"
                            value={form.data.confirm_new_password}
                            className="mt-1"
                            onChange={(event) => form.setData('confirm_new_password', event.target.value)}
                            required
                        />
                        <InputError message={form.errors.confirm_new_password} />
                    </div>

                    <div className="flex justify-end">
                        <Button type="submit" disabled={form.processing}>
                            Salvar
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}

AlterarSenha.layout = (page: ReactNode) => <AppLayout>{page}</AppLayout>;
