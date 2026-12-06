import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import { InputError } from '@/components/ui/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import GuestLayout from '@/Layouts/GuestLayout';

export default function Register() {
    const form = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        nascimento: '',
        saude_medicamento: '',
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post('/register', {
            onFinish: () => form.reset('password', 'password_confirmation'),
        });
    };

    return (
        <>
            <Head title="Cadastro" />
            <h1 className="text-xl font-semibold text-foreground">Cadastro</h1>
            <p className="mt-1 text-sm text-muted-foreground">A senha precisa ter pelo menos 8 caracteres.</p>

            <form onSubmit={submit} className="mt-6 space-y-4">
                <div>
                    <Label htmlFor="name">Nome</Label>
                    <Input id="name" value={form.data.name} className="mt-1" autoComplete="name" onChange={(event) => form.setData('name', event.target.value)} required />
                    <InputError message={form.errors.name} />
                </div>
                <div>
                    <Label htmlFor="email">E-mail</Label>
                    <Input id="email" type="email" value={form.data.email} className="mt-1" autoComplete="username" onChange={(event) => form.setData('email', event.target.value)} required />
                    <InputError message={form.errors.email} />
                </div>
                <div>
                    <Label htmlFor="password">Senha</Label>
                    <Input id="password" type="password" value={form.data.password} className="mt-1" autoComplete="new-password" onChange={(event) => form.setData('password', event.target.value)} required />
                    <InputError message={form.errors.password} />
                </div>
                <div>
                    <Label htmlFor="password_confirmation">Confirmar senha</Label>
                    <Input
                        id="password_confirmation"
                        type="password"
                        value={form.data.password_confirmation}
                        className="mt-1"
                        autoComplete="new-password"
                        onChange={(event) => form.setData('password_confirmation', event.target.value)}
                        required
                    />
                    <InputError message={form.errors.password_confirmation} />
                </div>
                <div>
                    <Label htmlFor="nascimento">Data de nascimento</Label>
                    <Input id="nascimento" type="date" value={form.data.nascimento} className="mt-1" onChange={(event) => form.setData('nascimento', event.target.value)} required />
                    <InputError message={form.errors.nascimento} />
                </div>
                <div>
                    <Label htmlFor="saude_medicamento">Saúde / medicamento</Label>
                    <Input
                        id="saude_medicamento"
                        value={form.data.saude_medicamento}
                        className="mt-1"
                        placeholder="Se sim, descrever"
                        onChange={(event) => form.setData('saude_medicamento', event.target.value)}
                    />
                    <InputError message={form.errors.saude_medicamento} />
                </div>
                <div className="flex items-center justify-end gap-4">
                    <Link href="/login" className="text-sm text-muted-foreground underline-offset-4 hover:underline">
                        Já tem o cadastro?
                    </Link>
                    <Button type="submit" disabled={form.processing}>
                        Cadastrar
                    </Button>
                </div>
            </form>
        </>
    );
}

Register.layout = (page: ReactNode) => <GuestLayout>{page}</GuestLayout>;
