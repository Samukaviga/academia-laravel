import { Link, useForm, usePage } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { InputError } from '@/components/ui/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AuthSplitLayout, { authButtonClass, authFieldClass, authLabelClass } from '@/Layouts/AuthSplitLayout';
import type { SharedProps } from '@/types';

export default function ForgotPassword() {
    const { flash } = usePage<SharedProps>().props;
    const form = useForm({ email: '' });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post('/forgot-password');
    };

    return (
        <AuthSplitLayout
            title="Esqueceu a senha"
            heading="Esqueceu a senha?"
            description="Informe o e-mail da conta. Enviaremos um link para você escolher uma nova senha."
        >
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
                        autoComplete="email"
                        autoFocus
                        required
                        value={form.data.email}
                        placeholder="seu.email@academia.com"
                        className={authFieldClass}
                        onChange={(event) => form.setData('email', event.target.value)}
                    />
                    <InputError message={form.errors.email} />
                </div>

                <Button type="submit" disabled={form.processing} className={authButtonClass}>
                    {form.processing ? 'Enviando...' : 'Enviar link'}
                </Button>

                <p className="text-center text-sm text-muted-foreground">
                    <Link href="/login" className="font-medium text-primary hover:text-primary/90">
                        Voltar ao login
                    </Link>
                </p>
            </form>
        </AuthSplitLayout>
    );
}
