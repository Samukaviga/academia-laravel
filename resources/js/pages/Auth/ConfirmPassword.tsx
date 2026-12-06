import { Head, useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import { InputError } from '@/components/ui/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import GuestLayout from '@/Layouts/GuestLayout';

export default function ConfirmPassword() {
    const form = useForm({ password: '' });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post('/confirm-password', {
            onFinish: () => form.reset('password'),
        });
    };

    return (
        <>
            <Head title="Confirmar senha" />
            <h1 className="text-xl font-semibold text-foreground">Confirmar senha</h1>
            <p className="mt-1 text-sm text-muted-foreground">Esta área pede a senha de novo antes de continuar.</p>
            <form onSubmit={submit} className="mt-6 space-y-4">
                <div>
                    <Label htmlFor="password">Senha</Label>
                    <Input
                        id="password"
                        type="password"
                        value={form.data.password}
                        className="mt-1"
                        autoComplete="current-password"
                        onChange={(event) => form.setData('password', event.target.value)}
                        required
                    />
                    <InputError message={form.errors.password} />
                </div>
                <div className="flex justify-end">
                    <Button type="submit" disabled={form.processing}>
                        Confirmar
                    </Button>
                </div>
            </form>
        </>
    );
}

ConfirmPassword.layout = (page: ReactNode) => <GuestLayout>{page}</GuestLayout>;
