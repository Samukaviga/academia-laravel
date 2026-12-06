import { useEffect, useId, useRef, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { agrupamentosCadastro } from '@/constants/agrupamentos';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { InputError } from '@/components/ui/input-error';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';

type Props = {
    aberto: boolean;
    titulo: string;
    rotuloConfirmar: string;
    agrupamento: string;
    nome: string;
    imagemAtual: string | null;
    arquivoKey: number;
    erros: {
        agrupamento?: string;
        nome?: string;
        imagem?: string;
    };
    processando: boolean;
    onAgrupamento: (valor: string) => void;
    onNome: (valor: string) => void;
    onImagem: (arquivo: File | null) => void;
    onSubmit: (event: FormEvent) => void;
    onFechar: () => void;
};

export function ExercicioDialog({
    aberto,
    titulo,
    rotuloConfirmar,
    agrupamento,
    nome,
    imagemAtual,
    arquivoKey,
    erros,
    processando,
    onAgrupamento,
    onNome,
    onImagem,
    onSubmit,
    onFechar,
}: Props) {
    const tituloId = useId();
    const painel = useRef<HTMLDivElement>(null);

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
                className="relative z-[71] w-full max-w-lg rounded-xl border border-border bg-card p-6 shadow-lg outline-none"
            >
                <h2 id={tituloId} className="text-lg font-semibold text-foreground">
                    {titulo}
                </h2>
                <form onSubmit={onSubmit} className="mt-4 space-y-4">
                    <div>
                        <Label htmlFor="exercicio-agrupamento">Agrupamento</Label>
                        <Select
                            id="exercicio-agrupamento"
                            value={agrupamento}
                            className="mt-1.5"
                            onChange={(event) => onAgrupamento(event.target.value)}
                        >
                            <option value="">Agrupamento</option>
                            {agrupamentosCadastro.map((item) => (
                                <option key={item.value} value={item.value}>
                                    {item.label}
                                </option>
                            ))}
                        </Select>
                        <InputError message={erros.agrupamento} />
                    </div>
                    <div>
                        <Label htmlFor="exercicio-nome">Nome</Label>
                        <Input
                            id="exercicio-nome"
                            value={nome}
                            maxLength={50}
                            className="mt-1.5"
                            onChange={(event) => onNome(event.target.value)}
                        />
                        <InputError message={erros.nome} />
                    </div>
                    <div>
                        <Label htmlFor="exercicio-imagem">GIF</Label>
                        {imagemAtual ? (
                            <img src={imagemAtual} alt="" className="mt-2 h-16 w-16 rounded-md border border-border object-cover" />
                        ) : null}
                        <Input
                            key={arquivoKey}
                            id="exercicio-imagem"
                            type="file"
                            accept="image/gif"
                            className="mt-1.5"
                            onChange={(event) => onImagem(event.target.files?.[0] ?? null)}
                        />
                        <p className="mt-1 text-xs text-muted-foreground">
                            {imagemAtual ? 'Envie outro GIF só se quiser trocar o atual.' : 'O arquivo precisa ser um GIF.'}
                        </p>
                        <InputError message={erros.imagem} />
                    </div>
                    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                        <Button type="button" variant="outline" onClick={onFechar}>
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={processando}>
                            {rotuloConfirmar}
                        </Button>
                    </div>
                </form>
            </div>
        </div>,
        document.body,
    );
}
