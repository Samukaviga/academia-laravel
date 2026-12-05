import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import { InputError } from '@/components/InputError';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/Layouts/AppLayout';

type Props = {
    treino: {
        id: number;
        nome: string | null;
        serie: string;
        obs: string;
    };
};

export default function EditarExercicio({ treino }: Props) {
    const form = useForm({
        id_treino: treino.id,
        serie: treino.serie,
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
                <Link href={`/professor/aluno/gif/${treino.id}`} className="text-sm text-muted-foreground underline-offset-4 hover:underline">
                    {treino.nome ?? 'Exercício'}
                </Link>
                <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">Editar dados</h1>

                <form onSubmit={submit} className="mt-6 space-y-4 rounded-xl border border-border bg-card p-6 shadow-sm">
                    <div>
                        <Label htmlFor="serie">Série</Label>
                        <Input id="serie" value={form.data.serie} maxLength={50} className="mt-1" onChange={(event) => form.setData('serie', event.target.value)} />
                        <InputError message={form.errors.serie} />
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
