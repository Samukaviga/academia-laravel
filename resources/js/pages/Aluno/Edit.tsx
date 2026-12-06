import { Head, useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { objetivos } from '@/constants/objetivos';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { InputError } from '@/components/ui/input-error';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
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
                <PageHeader backHref="/alunos" backLabel="Início" title="Editar meus dados" />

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
                        <Select
                            id="objetivo"
                            value={form.data.objetivo}
                            onChange={(event) => form.setData('objetivo', event.target.value)}
                        >
                            <option value="">Objetivo</option>
                            {opcoes.map((opcao) => (
                                <option key={opcao} value={opcao}>
                                    {opcao}
                                </option>
                            ))}
                        </Select>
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
