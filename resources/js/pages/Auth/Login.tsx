import { Head, Link, useForm, usePage } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import { InputError } from '@/components/ui/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import GuestLayout from '@/Layouts/GuestLayout';
import type { SharedProps } from '@/types';

export default function Login() {
    const { flash } = usePage<SharedProps>().props;
    const form = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post('/login', {
            onFinish: () => form.reset('password'),
        });
    };

    return (
        <>
            <Head title="Entrar" />
            <h1 className="text-xl font-semibold text-foreground">Entrar</h1>
            <p className="mt-1 text-sm text-muted-foreground">Use o e-mail e a senha da academia.</p>

            {flash.status ? (
                <p className="mt-4 rounded-md bg-success/10 px-3 py-2 text-sm text-foreground">{flash.status}</p>
            ) : null}

            <form onSubmit={submit} className="mt-6 space-y-4">
                <div>
                    <Label htmlFor="email">E-mail</Label>
                    <Input
                        id="email"
                        type="email"
                        autoComplete="username"
                        autoFocus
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
                        autoComplete="current-password"
                        value={form.data.password}
                        className="mt-1"
                        onChange={(event) => form.setData('password', event.target.value)}
                        required
                    />
                    <InputError message={form.errors.password} />
                </div>

                <label className="flex items-center gap-2 text-sm text-muted-foreground">
                    <input
                        type="checkbox"
                        checked={form.data.remember}
                        onChange={(event) => form.setData('remember', event.target.checked)}
                        className="rounded border-input text-primary focus:ring-ring"
                    />
                    Lembre-me
                </label>

                <div className="flex items-center justify-end gap-4">
                    <Link href="/forgot-password" className="text-sm text-muted-foreground underline-offset-4 hover:underline">
                        Esqueceu a senha?
                    </Link>
                    <Link href="/register" className="text-sm text-muted-foreground underline-offset-4 hover:underline">
                        Registre
                    </Link>
                    <Button type="submit" disabled={form.processing}>
                        Entrar
                    </Button>
                </div>
            </form>
        </>
    );
}

Login.layout = (page: ReactNode) => <GuestLayout>{page}</GuestLayout>;
