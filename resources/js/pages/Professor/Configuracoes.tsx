import { Head, useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { PlanosConfiguracao, type PlanoItem } from '@/components/professor/PlanosConfiguracao';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { InputError } from '@/components/ui/input-error';
import { Label } from '@/components/ui/label';
import AppLayout from '@/Layouts/AppLayout';

type Props = {
    antecedenciaDias: number;
    planos: PlanoItem[];
};

export default function Configuracoes({ antecedenciaDias, planos }: Props) {
    const form = useForm<{ antecedencia_dias: number | '' }>({
        antecedencia_dias: antecedenciaDias,
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.put('/professor/configuracoes/alertas');
    };

    return (
        <>
            <Head title="Configurações" />
            <div className="mx-auto max-w-3xl">
                <PageHeader
                    title="Configurações"
                    description="Alertas e planos da academia."
                />

                <form onSubmit={submit} className="mt-6 space-y-4 rounded-xl border border-border bg-card p-6 shadow-sm">
                    <div>
                        <h2 className="text-base font-semibold text-foreground">Alertas</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            O sininho avisa alunos ativos com data de troca no dia, atrasada ou dentro da antecedência.
                            Quem está sem data não entra aqui.
                        </p>
                    </div>

                    <div>
                        <Label htmlFor="antecedencia_dias">Avisar com quantos dias de antecedência</Label>
                        <Input
                            id="antecedencia_dias"
                            type="number"
                            min={0}
                            max={90}
                            step={1}
                            className="mt-1.5 max-w-[8rem]"
                            value={form.data.antecedencia_dias}
                            onChange={(event) => form.setData('antecedencia_dias', event.target.value === '' ? '' : Number(event.target.value))}
                            required
                        />
                        <p className="mt-1 text-xs text-muted-foreground">De 0 a 90. Zero avisa só no dia e os atrasados.</p>
                        <InputError message={form.errors.antecedencia_dias} />
                    </div>

                    <Button type="submit" disabled={form.processing}>
                        {form.processing ? 'Salvando...' : 'Salvar'}
                    </Button>
                </form>

                <PlanosConfiguracao planos={planos} />
            </div>
        </>
    );
}

Configuracoes.layout = (page: ReactNode) => <AppLayout>{page}</AppLayout>;
