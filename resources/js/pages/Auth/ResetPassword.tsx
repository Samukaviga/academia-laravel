import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import { InputError } from '@/components/ui/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import GuestLayout from '@/Layouts/GuestLayout';

type Props = {
    token: string;
    email: string;
};

export default function ResetPassword({ token, email }: Props) {
    const form = useForm({
        token,
        email,
        password: '',
        password_confirmation: '',
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post('/reset-password', {
            onFinish: () => form.reset('password', 'password_confirmation'),
        });
    };

    return (
        <>
            <Head title="Nova senha" />
            <h1 className="text-xl font-semibold text-foreground">Nova senha</h1>

            <form onSubmit={submit} className="mt-6 space-y-4">
                <div>
                    <Label htmlFor="email">E-mail</Label>
                    <Input
                        id="email"
                        type="email"
                        autoComplete="username"
                        value={form.data.email}
                        className="mt-1"
                        onChange={(event) => form.setData('email', event.target.value)}
                        required
                    />
                    <InputError message={form.errors.email} />
                </div>

                <div>
                    <Label htmlFor="password">Senha</Label>
                    <Input
                        id="password"
                        type="password"
                        autoComplete="new-password"
                        value={form.data.password}
                        className="mt-1"
                        onChange={(event) => form.setData('password', event.target.value)}
                        required
                    />
                    <InputError message={form.errors.password} />
                </div>

                <div>
                    <Label htmlFor="password_confirmation">Confirmar senha</Label>
                    <Input
                        id="password_confirmation"
                        type="password"
                        autoComplete="new-password"
                        value={form.data.password_confirmation}
                        className="mt-1"
                        onChange={(event) => form.setData('password_confirmation', event.target.value)}
                        required
                    />
                    <InputError message={form.errors.password_confirmation} />
                </div>

                <div className="flex items-center justify-between">
                    <Link href="/login" className="text-sm text-muted-foreground underline-offset-4 hover:underline">
                        Voltar ao login
                    </Link>
                    <Button type="submit" disabled={form.processing}>
                        Salvar senha
                    </Button>
                </div>
            </form>
        </>
    );
}

ResetPassword.layout = (page: ReactNode) => <GuestLayout>{page}</GuestLayout>;
