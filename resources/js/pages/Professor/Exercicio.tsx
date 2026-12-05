import { Head, useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import { InputError } from '@/components/InputError';
import { agrupamentosCadastro, selectClass } from '@/components/professor/agrupamentos';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/Layouts/AppLayout';

export default function Exercicio() {
    const form = useForm<{ agrupamento: string; nome: string; imagem: File | null }>({
        agrupamento: '',
        nome: '',
        imagem: null,
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post('/professor/exercicio/adicionar', { forceFormData: true });
    };

    return (
        <>
            <Head title="Adicionar exercício" />
            <div className="mx-auto max-w-3xl">
                <h1 className="text-2xl font-semibold tracking-tight text-foreground">Adicionar exercício</h1>
                <p className="mt-1 text-sm text-muted-foreground">O arquivo precisa ser um GIF.</p>

                <form onSubmit={submit} className="mt-6 space-y-4 rounded-xl border border-border bg-card p-6 shadow-sm">
                    <div>
                        <Label htmlFor="agrupamento">Agrupamento</Label>
                        <select
                            id="agrupamento"
                            value={form.data.agrupamento}
                            onChange={(event) => form.setData('agrupamento', event.target.value)}
                            className={selectClass}
                        >
                            <option value="">Agrupamento</option>
                            {agrupamentosCadastro.map((item) => (
                                <option key={item.value} value={item.value}>
                                    {item.label}
                                </option>
                            ))}
                        </select>
                        <InputError message={form.errors.agrupamento} />
                    </div>
                    <div>
                        <Label htmlFor="nome">Nome</Label>
                        <Input id="nome" value={form.data.nome} maxLength={50} className="mt-1" onChange={(event) => form.setData('nome', event.target.value)} />
                        <InputError message={form.errors.nome} />
                    </div>
                    <div>
                        <Label htmlFor="imagem">GIF</Label>
                        <Input
                            id="imagem"
                            type="file"
                            accept="image/gif"
                            className="mt-1"
                            onChange={(event) => form.setData('imagem', event.target.files?.[0] ?? null)}
                        />
                        <InputError message={form.errors.imagem} />
                    </div>
                    <Button type="submit" disabled={form.processing}>
                        Adicionar
                    </Button>
                </form>
            </div>
        </>
    );
}

Exercicio.layout = (page: ReactNode) => <AppLayout>{page}</AppLayout>;
