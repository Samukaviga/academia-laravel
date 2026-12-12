import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import { InputError } from '@/components/ui/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { SharedProps } from '@/types';

const FOTO_LOGIN = '/img/fundo-login.jpg';

export default function Login() {
    const { flash } = usePage<SharedProps>().props;
    const [mostrarFoto, setMostrarFoto] = useState(true);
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
            <div className="flex min-h-screen bg-background text-foreground [--primary:217_91%_48%] [--primary-hover:217_91%_40%] [--secondary:222_72%_32%] [--ring:217_91%_48%]">
                <div className="relative hidden min-w-0 flex-[1.8] overflow-hidden bg-sidebar lg:block">
                    {mostrarFoto ? (
                        <img
                            src={FOTO_LOGIN}
                            alt="Academia"
                            className="h-full w-full scale-105 object-cover blur-sm"
                            onError={() => setMostrarFoto(false)}
                        />
                    ) : null}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/55 via-black/45 to-black/10" />

                    <div className="pointer-events-none absolute inset-0 flex flex-col justify-between px-12 py-10 text-white">
                        <div className="flex items-center gap-2">
                            <div className="rounded-lg bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em]">
                                Academia
                            </div>
                        </div>

                        <div className="max-w-xl space-y-4">
                            <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">
                                    Treinos, fichas
                                e acompanhamento em um só lugar.
                            </h1>
                            <p className="max-w-md text-sm text-white/80 md:text-base">
                               Acompanhe a ficha e registre a evolução de cada sessão.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-4 text-xs text-white/65 md:text-sm">
                            <div className="rounded-full bg-black/40 px-4 py-1">• Treinos</div>
                            <div className="rounded-full bg-black/40 px-4 py-1">• Fichas</div>
                            <div className="rounded-full bg-black/40 px-4 py-1">• Acompanhamento</div>
                            <div className="rounded-full bg-black/40 px-4 py-1">• Avaliações Físicas</div>

                        </div>
                    </div>
                </div>

                <div className="relative flex min-w-0 flex-1 items-center justify-center bg-gradient-to-b from-background to-muted px-4 py-10 sm:px-8 lg:px-12">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,hsl(var(--primary)/0.22),transparent_55%)]" />

                    <div className="relative z-10 flex w-full max-w-md flex-col items-center">
                        <div className="w-full rounded-2xl border border-white/5 bg-background/80 p-8 shadow-xl backdrop-blur-2xl lg:p-10">
                            <div className="mb-8 space-y-6 text-left">
                                <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                                    <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                                    Acesso seguro
                                </div>
                                <div className="flex flex-col items-center gap-5">
                                    <img
                                        src="/logo/logo-academia.jpg"
                                        alt="Academia"
                                        className="h-20 w-auto object-contain sm:h-28 md:h-32"
                                    />
                                    <h2 className="w-full text-left text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                                        Bem-vindo(a)
                                    </h2>
                                </div>
                            </div>

                            {flash.status ? (
                                <p className="mb-5 rounded-md bg-success/10 px-3 py-2 text-sm text-foreground">{flash.status}</p>
                            ) : null}

                            <form onSubmit={submit} className="space-y-5">
                                <div className="space-y-2">
                                    <Label
                                        htmlFor="email"
                                        className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground"
                                    >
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
                                        className="h-11 bg-background/90 transition-shadow focus-visible:shadow-[0_0_0_3px_hsl(var(--primary)/0.15)]"
                                        onChange={(event) => form.setData('email', event.target.value)}
                                    />
                                    <InputError message={form.errors.email} />
                                </div>

                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <Label
                                            htmlFor="password"
                                            className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground"
                                        >
                                            Senha
                                        </Label>
                                        <Link
                                            href="/forgot-password"
                                            className="text-xs font-medium text-primary hover:text-primary/90"
                                        >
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
                                        className="h-11 bg-background/90 transition-shadow focus-visible:shadow-[0_0_0_3px_hsl(var(--primary)/0.15)]"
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

                                <Button
                                    type="submit"
                                    disabled={form.processing}
                                    className="h-11 w-full bg-gradient-to-br from-primary to-secondary text-sm font-semibold text-primary-foreground shadow-md hover:from-primary-hover hover:to-secondary"
                                >
                                    {form.processing ? 'Entrando...' : 'Entrar'}
                                </Button>

                                <p className="text-center text-sm text-muted-foreground">
                                    Ainda não tem conta?{' '}
                                    <Link href="/register" className="font-medium text-primary hover:text-primary/90">
                                        Registre
                                    </Link>
                                </p>
                            </form>

                            <div className="mt-6 border-t border-border/60 pt-4 text-[0.7rem] text-muted-foreground">
                                © {new Date().getFullYear()} Academia. Todos os direitos reservados.
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
