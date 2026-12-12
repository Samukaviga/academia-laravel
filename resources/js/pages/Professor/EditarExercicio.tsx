import { Head, useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { InputError } from '@/components/ui/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/Layouts/AppLayout';

type Props = {
    treino: {
        id: number;
        nome: string | null;
        serie: string;
        repeticao: string;
        obs: string;
    };
};

export default function EditarExercicio({ treino }: Props) {
    const form = useForm({
        id_treino: treino.id,
        serie: treino.serie,
        repeticao: treino.repeticao,
        obs: treino.obs,
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post(`/professor/aluno/editarDadosExercicio/${treino.id}`);
    };

    return (
        <>
            <Head title="Editar exercício" />
            <div className="mx-auto max-w-3xl">
                <PageHeader
                    backHref={`/professor/aluno/gif/${treino.id}`}
                    backLabel={treino.nome ?? 'Exercício'}
                    title="Editar dados"
                />

                <form onSubmit={submit} className="mt-6 space-y-4 rounded-xl border border-border bg-card p-6 shadow-sm">
                    <div>
                        <Label htmlFor="serie">Série</Label>
                        <Input id="serie" value={form.data.serie} maxLength={50} className="mt-1" onChange={(event) => form.setData('serie', event.target.value)} />
                        <InputError message={form.errors.serie} />
                    </div>
                    <div>
                        <Label htmlFor="repeticao">Repetição</Label>
                        <Input
                            id="repeticao"
                            value={form.data.repeticao}
                            maxLength={50}
                            className="mt-1"
                            onChange={(event) => form.setData('repeticao', event.target.value)}
                        />
                        <InputError message={form.errors.repeticao} />
                    </div>
                    <div>
                        <Label htmlFor="obs">OBS</Label>
                        <Input id="obs" value={form.data.obs} maxLength={50} className="mt-1" onChange={(event) => form.setData('obs', event.target.value)} />
                        <InputError message={form.errors.obs} />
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

EditarExercicio.layout = (page: ReactNode) => <AppLayout>{page}</AppLayout>;
