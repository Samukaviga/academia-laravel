import { Head, useForm, usePage } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { InputError } from '@/components/ui/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/Layouts/AppLayout';
import type { SharedProps } from '@/types';

export default function Edit() {
    const { auth, flash } = usePage<SharedProps>().props;
    const perfil = useForm({
        name: auth.user?.name ?? '',
        email: auth.user?.email ?? '',
    });
    const senha = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });
    const exclusao = useForm({ password: '' });

    const salvarPerfil = (event: FormEvent) => {
        event.preventDefault();
        perfil.patch('/profile');
    };

    const salvarSenha = (event: FormEvent) => {
        event.preventDefault();
        senha.put('/password', {
            errorBag: 'updatePassword',
            preserveScroll: true,
            onSuccess: () => senha.reset(),
        });
    };

    const excluir = (event: FormEvent) => {
        event.preventDefault();
        if (!window.confirm('Excluir esta conta?')) {
            return;
        }
        exclusao.delete('/profile', { errorBag: 'userDeletion', preserveScroll: true });
    };

    return (
        <>
            <Head title="Perfil" />
            <div className="mx-auto max-w-xl space-y-6">
                <PageHeader title="Perfil" />

                <form onSubmit={salvarPerfil} className="space-y-4 rounded-xl border border-border bg-card p-6 shadow-sm">
                    <h2 className="text-lg font-semibold text-foreground">Dados</h2>
                    <div>
                        <Label htmlFor="name">Nome</Label>
                        <Input id="name" value={perfil.data.name} className="mt-1" onChange={(event) => perfil.setData('name', event.target.value)} required />
                        <InputError message={perfil.errors.name} />
                    </div>
                    <div>
                        <Label htmlFor="email">E-mail</Label>
                        <Input id="email" type="email" value={perfil.data.email} className="mt-1" onChange={(event) => perfil.setData('email', event.target.value)} required />
                        <InputError message={perfil.errors.email} />
                    </div>
                    <div className="flex items-center gap-3">
                        <Button type="submit" disabled={perfil.processing}>
                            Salvar
                        </Button>
                        {flash.status === 'profile-updated' ? <p className="text-sm text-muted-foreground">Salvo.</p> : null}
                    </div>
                </form>

                <form onSubmit={salvarSenha} className="space-y-4 rounded-xl border border-border bg-card p-6 shadow-sm">
                    <h2 className="text-lg font-semibold text-foreground">Senha</h2>
                    <div>
                        <Label htmlFor="current_password">Senha atual</Label>
                        <Input id="current_password" type="password" value={senha.data.current_password} className="mt-1" autoComplete="current-password" onChange={(event) => senha.setData('current_password', event.target.value)} />
                        <InputError message={senha.errors.current_password} />
                    </div>
                    <div>
                        <Label htmlFor="password">Senha nova</Label>
                        <Input id="password" type="password" value={senha.data.password} className="mt-1" autoComplete="new-password" onChange={(event) => senha.setData('password', event.target.value)} />
                        <InputError message={senha.errors.password} />
                    </div>
                    <div>
                        <Label htmlFor="password_confirmation">Confirmar senha</Label>
                        <Input id="password_confirmation" type="password" value={senha.data.password_confirmation} className="mt-1" autoComplete="new-password" onChange={(event) => senha.setData('password_confirmation', event.target.value)} />
                        <InputError message={senha.errors.password_confirmation} />
                    </div>
                    <div className="flex items-center gap-3">
                        <Button type="submit" disabled={senha.processing}>
                            Salvar
                        </Button>
                        {flash.status === 'password-updated' ? <p className="text-sm text-muted-foreground">Salvo.</p> : null}
                    </div>
                </form>

                <form onSubmit={excluir} className="space-y-4 rounded-xl border border-destructive/30 bg-card p-6 shadow-sm">
                    <h2 className="text-lg font-semibold text-foreground">Excluir conta</h2>
                    <p className="text-sm text-muted-foreground">A conta e os dados ligados a ela saem de vez. Confirme com a senha.</p>
                    <div>
                        <Label htmlFor="delete_password">Senha</Label>
                        <Input id="delete_password" type="password" value={exclusao.data.password} className="mt-1" autoComplete="current-password" onChange={(event) => exclusao.setData('password', event.target.value)} />
                        <InputError message={exclusao.errors.password} />
                    </div>
                    <Button type="submit" variant="destructive" disabled={exclusao.processing}>
                        Excluir conta
                    </Button>
                </form>
            </div>
        </>
    );
}

Edit.layout = (page: ReactNode) => <AppLayout>{page}</AppLayout>;
