import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import { InputError } from '@/components/InputError';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/Layouts/AppLayout';

type Props = {
    aluno: {
        id: number;
        name: string;
        saude_medicamento: string;
        objetivo: string;
        data_nascimento: string;
    };
};

const objetivos = ['Emagrecimento', 'Hipertrofia', 'Hipertrofia + Emagrecimento'];

export default function Edit({ aluno }: Props) {
    const form = useForm({
        name: aluno.name ?? '',
        saude_medicamento: aluno.saude_medicamento ?? '',
        objetivo: aluno.objetivo ?? '',
        data_nascimento: aluno.data_nascimento ?? '',
    });

    const opcoes = form.data.objetivo && !objetivos.includes(form.data.objetivo)
        ? [form.data.objetivo, ...objetivos]
        : objetivos;

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.put(`/alunos/${aluno.id}/atualizar`);
    };

    return (
        <>
            <Head title="Editar meus dados" />
            <div className="mx-auto max-w-3xl">
                <Link href="/alunos" className="text-sm text-muted-foreground underline-offset-4 hover:underline">
                    Início
                </Link>
                <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">Editar meus dados</h1>

                <form onSubmit={submit} className="mt-6 space-y-4 rounded-xl border border-border bg-card p-6 shadow-sm">
                    <div>
                        <Label htmlFor="name">Nome completo</Label>
                        <Input
                            id="name"
                            value={form.data.name}
                            className="mt-1"
                            maxLength={50}
                            onChange={(event) => form.setData('name', event.target.value)}
                            required
                        />
                        <InputError message={form.errors.name} />
                    </div>

                    <div>
                        <Label htmlFor="saude_medicamento">Saúde / medicamento</Label>
                        <Input
                            id="saude_medicamento"
                            value={form.data.saude_medicamento}
                            className="mt-1"
                            maxLength={50}
                            onChange={(event) => form.setData('saude_medicamento', event.target.value)}
                        />
                        <InputError message={form.errors.saude_medicamento} />
                    </div>

                    <div>
                        <Label htmlFor="objetivo">Objetivo</Label>
                        <select
                            id="objetivo"
                            value={form.data.objetivo}
                            onChange={(event) => form.setData('objetivo', event.target.value)}
                            className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            <option value="">Objetivo</option>
                            {opcoes.map((opcao) => (
                                <option key={opcao} value={opcao}>
                                    {opcao}
                                </option>
                            ))}
                        </select>
                        <InputError message={form.errors.objetivo} />
                    </div>

                    <div>
                        <Label htmlFor="data_nascimento">Data de nascimento</Label>
                        <Input
                            id="data_nascimento"
                            type="date"
                            value={form.data.data_nascimento}
                            className="mt-1"
                            onChange={(event) => form.setData('data_nascimento', event.target.value)}
                        />
                        <InputError message={form.errors.data_nascimento} />
                    </div>

                    <div className="flex justify-end">
                        <Button type="submit" disabled={form.processing}>
                            Salvar
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}

Edit.layout = (page: ReactNode) => <AppLayout>{page}</AppLayout>;
