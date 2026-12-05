import { Head, Link, router, useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/Layouts/AppLayout';

type AlunoItem = {
    id: number;
    name: string;
};

type LinkPagina = {
    url: string | null;
    label: string;
    active: boolean;
};

type Props = {
    alunos: {
        data: AlunoItem[];
        links: LinkPagina[];
    };
    filtro: string;
};

function rotulo(label: string): string {
    if (label.includes('Previous') || label.includes('Anterior')) {
        return 'Anterior';
    }
    if (label.includes('Next') || label.includes('Próxima') || label.includes('Próximo')) {
        return 'Próxima';
    }
    return label;
}

export default function Index({ alunos, filtro }: Props) {
    const form = useForm({ nome: filtro ?? '' });

    const pesquisar = (event: FormEvent) => {
        event.preventDefault();
        form.post('/professor/pesquisar');
    };

    const excluir = (id: number, nome: string) => {
        if (!window.confirm(`Excluir o aluno ${nome}?`)) {
            return;
        }
        router.delete(`/professor/aluno/excluir/${id}`);
    };

    return (
        <>
            <Head title="Alunos" />
            <div className="mx-auto max-w-5xl space-y-6">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-foreground">Alunos</h1>
                    <p className="mt-1 text-sm text-muted-foreground">Pesquise pelo nome ou abra a ficha de um aluno.</p>
                </div>

                <form onSubmit={pesquisar} className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-sm sm:flex-row sm:items-end">
                    <div className="flex-1">
                        <Label htmlFor="nome">Nome</Label>
                        <Input
                            id="nome"
                            value={form.data.nome}
                            className="mt-1"
                            onChange={(event) => form.setData('nome', event.target.value)}
                        />
                    </div>
                    <div className="flex gap-2">
                        <Button type="submit" disabled={form.processing}>
                            Filtrar
                        </Button>
                        <Button asChild type="button" variant="outline">
                            <Link href="/professor">Limpar</Link>
                        </Button>
                    </div>
                </form>

                <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-border bg-muted/50 text-muted-foreground">
                            <tr>
                                <th className="px-4 py-3 font-medium">ID</th>
                                <th className="px-4 py-3 font-medium">Nome</th>
                                <th className="px-4 py-3 font-medium">Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            {alunos.data.length === 0 ? (
                                <tr>
                                    <td colSpan={3} className="px-4 py-8 text-center text-muted-foreground">
                                        Nenhum aluno encontrado.
                                    </td>
                                </tr>
                            ) : (
                                alunos.data.map((aluno) => (
                                    <tr key={aluno.id} className="border-b border-border last:border-0">
                                        <td className="px-4 py-3 text-muted-foreground">{aluno.id}</td>
                                        <td className="px-4 py-3 font-medium text-foreground">{aluno.name}</td>
                                        <td className="px-4 py-3">
                                            <div className="flex gap-2">
                                                <Button asChild size="sm" variant="outline">
                                                    <Link href={`/professor/${aluno.id}/aluno`}>Abrir</Link>
                                                </Button>
                                                <Button size="sm" variant="destructive" onClick={() => excluir(aluno.id, aluno.name)}>
                                                    Excluir
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {alunos.links.length > 3 ? (
                    <nav className="flex flex-wrap gap-2">
                        {alunos.links.map((link, index) =>
                            link.url ? (
                                <Link
                                    key={`${link.label}-${index}`}
                                    href={link.url}
                                    className={`rounded-md border px-3 py-1.5 text-sm ${
                                        link.active
                                            ? 'border-primary bg-primary text-primary-foreground'
                                            : 'border-border bg-card text-foreground hover:bg-accent'
                                    }`}
                                >
                                    {rotulo(link.label)}
                                </Link>
                            ) : (
                                <span key={`${link.label}-${index}`} className="rounded-md border border-border px-3 py-1.5 text-sm text-muted-foreground">
                                    {rotulo(link.label)}
                                </span>
                            ),
                        )}
                    </nav>
                ) : null}
            </div>
        </>
    );
}

Index.layout = (page: ReactNode) => <AppLayout>{page}</AppLayout>;
