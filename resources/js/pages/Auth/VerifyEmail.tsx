import { Head, router, useForm, usePage } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import GuestLayout from '@/Layouts/GuestLayout';
import { apagarInscricaoPush } from '@/lib/push';
import type { SharedProps } from '@/types';

export default function VerifyEmail() {
    const { flash } = usePage<SharedProps>().props;
    const form = useForm({});

    const reenviar = (event: FormEvent) => {
        event.preventDefault();
        form.post('/email/verification-notification');
    };

    const sair = (event: FormEvent) => {
        event.preventDefault();
        void apagarInscricaoPush().finally(() => {
            router.post('/logout');
        });
    };

    return (
        <>
            <Head title="Verificar e-mail" />
            <h1 className="text-xl font-semibold text-foreground">Verificar e-mail</h1>
            <p className="mt-2 text-sm text-muted-foreground">
                Confirme o endereço pelo link que enviamos. Se não chegou, peça outro.
            </p>
            {flash.status === 'verification-link-sent' ? (
                <p className="mt-4 rounded-md bg-success/10 px-3 py-2 text-sm text-foreground">Um novo link foi enviado para o seu e-mail.</p>
            ) : null}
            <div className="mt-6 flex items-center justify-between">
                <form onSubmit={reenviar}>
                    <Button type="submit" disabled={form.processing}>
                        Reenviar e-mail
                    </Button>
                </form>
                <form onSubmit={sair}>
                    <button type="submit" className="text-sm text-muted-foreground underline-offset-4 hover:underline">
                        Sair
                    </button>
                </form>
            </div>
        </>
    );
}

VerifyEmail.layout = (page: ReactNode) => <GuestLayout>{page}</GuestLayout>;
