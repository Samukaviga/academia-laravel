import { Head, Link, useForm, usePage } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import { InputError } from '@/components/ui/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import GuestLayout from '@/Layouts/GuestLayout';
import type { SharedProps } from '@/types';

export default function ForgotPassword() {
    const { flash } = usePage<SharedProps>().props;
    const form = useForm({ email: '' });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post('/forgot-password');
    };

    return (
        <>
            <Head title="Esqueceu a senha" />
            <h1 className="text-xl font-semibold text-foreground">Esqueceu a senha?</h1>
            <p className="mt-2 text-sm text-muted-foreground">
                Informe o e-mail da conta. Enviaremos um link para você escolher uma nova senha.
            </p>

            {flash.status ? (
                <p className="mt-4 rounded-md bg-success/10 px-3 py-2 text-sm text-foreground">{flash.status}</p>
            ) : null}

            <form onSubmit={submit} className="mt-6 space-y-4">
                <div>
                    <Label htmlFor="email">E-mail</Label>
                    <Input
                        id="email"
                        type="email"
                        autoFocus
                        value={form.data.email}
                        className="mt-1"
                        onChange={(event) => form.setData('email', event.target.value)}
                        required
                    />
                    <InputError message={form.errors.email} />
                </div>

                <div className="flex items-center justify-between">
                    <Link href="/login" className="text-sm text-muted-foreground underline-offset-4 hover:underline">
                        Voltar ao login
                    </Link>
                    <Button type="submit" disabled={form.processing}>
                        Enviar link
                    </Button>
                </div>
            </form>
        </>
    );
}

ForgotPassword.layout = (page: ReactNode) => <GuestLayout>{page}</GuestLayout>;
