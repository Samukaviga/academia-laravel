import { Head, useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { InputError } from '@/components/ui/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/Layouts/AppLayout';

type Props = {
    aluno: {
        id: number;
        name: string;
        data_inicio: string;
        data_troca: string;
    };
};

export default function EditarAluno({ aluno }: Props) {
    const form = useForm({
        id_aluno: aluno.id,
        data_inicio: aluno.data_inicio,
        data_troca: aluno.data_troca,
    });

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
                        <Label htmlFor="data_inicio">Data de início</Label>
                        <Input id="data_inicio" type="date" value={form.data.data_inicio} className="mt-1" onChange={(event) => form.setData('data_inicio', event.target.value)} />
                        <InputError message={form.errors.data_inicio} />
                    </div>
                    <div>
                        <Label htmlFor="data_troca">Data de troca</Label>
                        <Input id="data_troca" type="date" value={form.data.data_troca} className="mt-1" onChange={(event) => form.setData('data_troca', event.target.value)} />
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
