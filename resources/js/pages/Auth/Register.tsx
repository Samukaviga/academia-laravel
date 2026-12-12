import { Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { InputError } from '@/components/ui/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AuthSplitLayout, { authButtonClass, authFieldClass, authLabelClass } from '@/Layouts/AuthSplitLayout';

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
        <AuthSplitLayout
            title="Cadastro"
            heading="Cadastro"
            description="A senha precisa ter pelo menos 8 caracteres."
        >
            <form onSubmit={submit} className="space-y-5">
                <div className="space-y-2">
                    <Label htmlFor="name" className={authLabelClass}>
                        Nome
                    </Label>
                    <Input
                        id="name"
                        value={form.data.name}
                        autoComplete="name"
                        autoFocus
                        required
                        className={authFieldClass}
                        onChange={(event) => form.setData('name', event.target.value)}
                    />
                    <InputError message={form.errors.name} />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="email" className={authLabelClass}>
                        E-mail
                    </Label>
                    <Input
                        id="email"
                        type="email"
                        value={form.data.email}
                        autoComplete="username"
                        required
                        placeholder="seu.email@academia.com"
                        className={authFieldClass}
                        onChange={(event) => form.setData('email', event.target.value)}
                    />
                    <InputError message={form.errors.email} />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="password" className={authLabelClass}>
                        Senha
                    </Label>
                    <Input
                        id="password"
                        type="password"
                        value={form.data.password}
                        autoComplete="new-password"
                        required
                        className={authFieldClass}
                        onChange={(event) => form.setData('password', event.target.value)}
                    />
                    <InputError message={form.errors.password} />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="password_confirmation" className={authLabelClass}>
                        Confirmar senha
                    </Label>
                    <Input
                        id="password_confirmation"
                        type="password"
                        value={form.data.password_confirmation}
                        autoComplete="new-password"
                        required
                        className={authFieldClass}
                        onChange={(event) => form.setData('password_confirmation', event.target.value)}
                    />
                    <InputError message={form.errors.password_confirmation} />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="nascimento" className={authLabelClass}>
                        Data de nascimento
                    </Label>
                    <Input
                        id="nascimento"
                        type="date"
                        value={form.data.nascimento}
                        required
                        className={authFieldClass}
                        onChange={(event) => form.setData('nascimento', event.target.value)}
                    />
                    <InputError message={form.errors.nascimento} />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="saude_medicamento" className={authLabelClass}>
                        Saúde / medicamento
                    </Label>
                    <Input
                        id="saude_medicamento"
                        value={form.data.saude_medicamento}
                        placeholder="Se sim, descrever"
                        className={authFieldClass}
                        onChange={(event) => form.setData('saude_medicamento', event.target.value)}
                    />
                    <InputError message={form.errors.saude_medicamento} />
                </div>

                <Button type="submit" disabled={form.processing} className={authButtonClass}>
                    {form.processing ? 'Cadastrando...' : 'Cadastrar'}
                </Button>

                <p className="text-center text-sm text-muted-foreground">
                    Já tem o cadastro?{' '}
                    <Link href="/login" className="font-medium text-primary hover:text-primary/90">
                        Entrar
                    </Link>
                </p>
            </form>
        </AuthSplitLayout>
    );
}
