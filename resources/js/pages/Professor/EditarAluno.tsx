import { Head, useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { objetivos } from '@/constants/objetivos';
import { InputError } from '@/components/ui/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import AppLayout from '@/Layouts/AppLayout';

type PlanoOpcao = {
    id: number;
    nome: string;
};

type Props = {
    aluno: {
        id: number;
        name: string;
        saude_medicamento: string;
        objetivo: string;
        data_nascimento: string;
        data_inicio: string;
        data_troca: string;
        plano_id: number | null;
    };
    planos: PlanoOpcao[];
};

export default function EditarAluno({ aluno, planos }: Props) {
    const form = useForm({
        name: aluno.name ?? '',
        saude_medicamento: aluno.saude_medicamento ?? '',
        objetivo: aluno.objetivo ?? '',
        data_nascimento: aluno.data_nascimento ?? '',
        data_inicio: aluno.data_inicio ?? '',
        data_troca: aluno.data_troca ?? '',
        plano_id: (aluno.plano_id ?? '') as number | '',
    });

    const opcoes = form.data.objetivo && !objetivos.includes(form.data.objetivo) ? [form.data.objetivo, ...objetivos] : objetivos;

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.put(`/professor/${aluno.id}/aluno/editar`);
    };

    return (
        <>
            <Head title="Editar aluno" />
            <div className="mx-auto max-w-3xl">
                <PageHeader
                    backHref={`/professor/${aluno.id}/aluno`}
                    backLabel={aluno.name}
                    title="Editar dados do aluno"
                />

                <form onSubmit={submit} className="mt-6 space-y-4 rounded-xl border border-border bg-card p-6 shadow-sm">
                    <div>
                        <Label htmlFor="name">Nome completo</Label>
                        <Input
                            id="name"
                            value={form.data.name}
                            className="mt-1"
                            maxLength={50}
                            required
                            onChange={(event) => form.setData('name', event.target.value)}
                        />
                        <InputError message={form.errors.name} />
                    </div>
                    <div>
                        <Label htmlFor="plano_id">Plano</Label>
                        <Select
                            id="plano_id"
                            value={form.data.plano_id === '' ? '' : String(form.data.plano_id)}
                            required
                            onChange={(event) => form.setData('plano_id', event.target.value === '' ? '' : Number(event.target.value))}
                        >
                            {form.data.plano_id === '' ? <option value="">Plano</option> : null}
                            {planos.map((plano) => (
                                <option key={plano.id} value={plano.id}>
                                    {plano.nome}
                                </option>
                            ))}
                        </Select>
                        <InputError message={form.errors.plano_id} />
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
                        <Select id="objetivo" value={form.data.objetivo} onChange={(event) => form.setData('objetivo', event.target.value)}>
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
                        <Label htmlFor="data_inicio">Data de início</Label>
                        <Input
                            id="data_inicio"
                            type="date"
                            value={form.data.data_inicio}
                            className="mt-1"
                            onChange={(event) => form.setData('data_inicio', event.target.value)}
                        />
                        <InputError message={form.errors.data_inicio} />
                    </div>
                    <div>
                        <Label htmlFor="data_troca">Data de troca</Label>
                        <Input
                            id="data_troca"
                            type="date"
                            value={form.data.data_troca}
                            className="mt-1"
                            onChange={(event) => form.setData('data_troca', event.target.value)}
                        />
                        <InputError message={form.errors.data_troca} />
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

EditarAluno.layout = (page: ReactNode) => <AppLayout>{page}</AppLayout>;
