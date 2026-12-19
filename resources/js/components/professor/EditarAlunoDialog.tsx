import { useEffect, useId, useRef, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { objetivos } from '@/constants/objetivos';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { InputError } from '@/components/ui/input-error';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';

type Props = {
    aberto: boolean;
    nome: string;
    dataNascimento: string;
    saude: string;
    objetivo: string;
    dataInicio: string;
    dataTroca: string;
    planoId: number | '';
    planos: { id: number; nome: string }[];
    categoria: string;
    assinaturaId: number | '';
    assinaturas: { id: number; nome: string }[];
    diaVencimento: number | '';
    erroNome?: string;
    erroNascimento?: string;
    erroSaude?: string;
    erroObjetivo?: string;
    erroInicio?: string;
    erroTroca?: string;
    erroPlano?: string;
    erroCategoria?: string;
    erroAssinatura?: string;
    erroDiaVencimento?: string;
    processando: boolean;
    onNome: (valor: string) => void;
    onNascimento: (valor: string) => void;
    onSaude: (valor: string) => void;
    onObjetivo: (valor: string) => void;
    onInicio: (valor: string) => void;
    onTroca: (valor: string) => void;
    onPlano: (valor: number | '') => void;
    onCategoria: (valor: string) => void;
    onAssinatura: (valor: number | '') => void;
    onDiaVencimento: (valor: number | '') => void;
    onSubmit: (event: FormEvent) => void;
    onFechar: () => void;
};

export function EditarAlunoDialog({
    aberto,
    nome,
    dataNascimento,
    saude,
    objetivo,
    dataInicio,
    dataTroca,
    planoId,
    planos,
    categoria,
    assinaturaId,
    assinaturas,
    diaVencimento,
    erroNome,
    erroNascimento,
    erroSaude,
    erroObjetivo,
    erroInicio,
    erroTroca,
    erroPlano,
    erroCategoria,
    erroAssinatura,
    erroDiaVencimento,
    processando,
    onNome,
    onNascimento,
    onSaude,
    onObjetivo,
    onInicio,
    onTroca,
    onPlano,
    onCategoria,
    onAssinatura,
    onDiaVencimento,
    onSubmit,
    onFechar,
}: Props) {
    const tituloId = useId();
    const painel = useRef<HTMLDivElement>(null);
    const opcoes = objetivo && !objetivos.includes(objetivo) ? [objetivo, ...objetivos] : objetivos;

    useEffect(() => {
        if (!aberto) {
            return;
        }

        painel.current?.focus();
        const anterior = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const tecla = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onFechar();
            }
        };

        document.addEventListener('keydown', tecla);

        return () => {
            document.body.style.overflow = anterior;
            document.removeEventListener('keydown', tecla);
        };
    }, [aberto, onFechar]);

    if (!aberto) {
        return null;
    }

    return createPortal(
        <div className="fixed inset-0 z-[70] flex items-end justify-center p-4 sm:items-center">
            <button type="button" className="absolute inset-0 bg-foreground/40" aria-label="Fechar" onClick={onFechar} />
            <div
                ref={painel}
                role="dialog"
                aria-modal="true"
                aria-labelledby={tituloId}
                tabIndex={-1}
                className="relative z-[71] max-h-[min(90vh,40rem)] w-full max-w-lg overflow-y-auto rounded-xl border border-border bg-card p-6 shadow-lg outline-none"
            >
                <h2 id={tituloId} className="text-lg font-semibold text-foreground">
                    Editar dados do aluno
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">{nome}</p>
                <form onSubmit={onSubmit} className="mt-4 space-y-4">
                    <div>
                        <Label htmlFor="name">Nome completo</Label>
                        <Input
                            id="name"
                            value={nome}
                            className="mt-1.5"
                            maxLength={50}
                            required
                            onChange={(event) => onNome(event.target.value)}
                        />
                        <InputError message={erroNome} />
                    </div>
                    <div>
                        <Label htmlFor="plano_id">Plano</Label>
                        <Select
                            id="plano_id"
                            className="mt-1.5"
                            value={planoId === '' ? '' : String(planoId)}
                            required
                            onChange={(event) => onPlano(event.target.value === '' ? '' : Number(event.target.value))}
                        >
                            {planoId === '' ? <option value="">Plano</option> : null}
                            {planos.map((plano) => (
                                <option key={plano.id} value={plano.id}>
                                    {plano.nome}
                                </option>
                            ))}
                        </Select>
                        <InputError message={erroPlano} />
                    </div>
                    <div>
                        <Label htmlFor="categoria">Categoria</Label>
                        <Select
                            id="categoria"
                            className="mt-1.5"
                            value={categoria}
                            required
                            onChange={(event) => onCategoria(event.target.value)}
                        >
                            <option value="academia">Academia</option>
                            <option value="assinante">Assinante</option>
                        </Select>
                        <InputError message={erroCategoria} />
                    </div>
                    {categoria === 'assinante' ? (
                        <div>
                            <Label htmlFor="assinatura_id">Assinatura</Label>
                            <Select
                                id="assinatura_id"
                                className="mt-1.5"
                                value={assinaturaId === '' ? '' : String(assinaturaId)}
                                required
                                onChange={(event) => onAssinatura(event.target.value === '' ? '' : Number(event.target.value))}
                            >
                                {assinaturaId === '' ? <option value="">Assinatura</option> : null}
                                {assinaturas.map((assinatura) => (
                                    <option key={assinatura.id} value={assinatura.id}>
                                        {assinatura.nome}
                                    </option>
                                ))}
                            </Select>
                            <InputError message={erroAssinatura} />
                        </div>
                    ) : (
                        <div>
                            <Label htmlFor="dia_vencimento">Dia de vencimento</Label>
                            <Input
                                id="dia_vencimento"
                                type="number"
                                min={1}
                                max={31}
                                step={1}
                                className="mt-1.5"
                                value={diaVencimento}
                                onChange={(event) =>
                                    onDiaVencimento(event.target.value === '' ? '' : Number(event.target.value))
                                }
                            />
                            <InputError message={erroDiaVencimento} />
                        </div>
                    )}
                    <div>
                        <Label htmlFor="data_nascimento">Data de nascimento</Label>
                        <Input
                            id="data_nascimento"
                            type="date"
                            value={dataNascimento}
                            className="mt-1.5"
                            onChange={(event) => onNascimento(event.target.value)}
                        />
                        <InputError message={erroNascimento} />
                    </div>
                    <div>
                        <Label htmlFor="saude_medicamento">Saúde / medicamento</Label>
                        <Input
                            id="saude_medicamento"
                            value={saude}
                            className="mt-1.5"
                            maxLength={50}
                            onChange={(event) => onSaude(event.target.value)}
                        />
                        <InputError message={erroSaude} />
                    </div>
                    <div>
                        <Label htmlFor="objetivo">Objetivo</Label>
                        <Select id="objetivo" value={objetivo} onChange={(event) => onObjetivo(event.target.value)}>
                            <option value="">Objetivo</option>
                            {opcoes.map((opcao) => (
                                <option key={opcao} value={opcao}>
                                    {opcao}
                                </option>
                            ))}
                        </Select>
                        <InputError message={erroObjetivo} />
                    </div>
                    <div>
                        <Label htmlFor="data_inicio">Data de início</Label>
                        <Input
                            id="data_inicio"
                            type="date"
                            value={dataInicio}
                            className="mt-1.5"
                            onChange={(event) => onInicio(event.target.value)}
                        />
                        <InputError message={erroInicio} />
                    </div>
                    <div>
                        <Label htmlFor="data_troca">Data de troca</Label>
                        <Input
                            id="data_troca"
                            type="date"
                            value={dataTroca}
                            className="mt-1.5"
                            onChange={(event) => onTroca(event.target.value)}
                        />
                        <InputError message={erroTroca} />
                    </div>
                    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                        <Button type="button" variant="outline" onClick={onFechar}>
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={processando}>
                            Salvar
                        </Button>
                    </div>
                </form>
            </div>
        </div>,
        document.body,
    );
}
