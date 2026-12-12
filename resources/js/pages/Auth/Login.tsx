import { Link, useForm, usePage } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { InputError } from '@/components/ui/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AuthSplitLayout, { authButtonClass, authFieldClass, authLabelClass } from '@/Layouts/AuthSplitLayout';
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
        <AuthSplitLayout title="Entrar" heading="Bem-vindo(a)">
            {flash.status ? (
                <p className="mb-5 rounded-md bg-success/10 px-3 py-2 text-sm text-foreground">{flash.status}</p>
            ) : null}

            <form onSubmit={submit} className="space-y-5">
                <div className="space-y-2">
                    <Label htmlFor="email" className={authLabelClass}>
                        E-mail
                    </Label>
                    <Input
                        id="email"
                        type="email"
                        autoComplete="username"
                        autoFocus
                        required
                        value={form.data.email}
                        placeholder="seu.email@academia.com"
                        className={authFieldClass}
                        onChange={(event) => form.setData('email', event.target.value)}
                    />
                    <InputError message={form.errors.email} />
                </div>

                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <Label htmlFor="password" className={authLabelClass}>
                            Senha
                        </Label>
                        <Link href="/forgot-password" className="text-xs font-medium text-primary hover:text-primary/90">
                            Esqueceu a senha?
                        </Link>
                    </div>
                    <Input
                        id="password"
                        type="password"
                        autoComplete="current-password"
                        required
                        value={form.data.password}
                        placeholder="Digite sua senha"
                        className={authFieldClass}
                        onChange={(event) => form.setData('password', event.target.value)}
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

                <Button type="submit" disabled={form.processing} className={authButtonClass}>
                    {form.processing ? 'Entrando...' : 'Entrar'}
                </Button>

                <p className="text-center text-sm text-muted-foreground">
                    Ainda não tem conta?{' '}
                    <Link href="/register" className="font-medium text-primary hover:text-primary/90">
                        Registre
                    </Link>
                </p>
            </form>
        </AuthSplitLayout>
    );
}
