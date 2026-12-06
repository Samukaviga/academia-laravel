import { ChevronDown, Search } from 'lucide-react';
import { useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils';

export type OpcaoBusca = {
    value: string;
    label: string;
};

type Props = {
    id: string;
    value: string;
    placeholder: string;
    buscaPlaceholder: string;
    opcoes: OpcaoBusca[];
    onChange: (valor: string) => void;
};

type Caixa = {
    top: number;
    left: number;
    width: number;
    acima: boolean;
};

function normalizar(texto: string): string {
    return texto
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
}

export function SearchSelect({ id, value, placeholder, buscaPlaceholder, opcoes, onChange }: Props) {
    const listaId = useId();
    const gatilho = useRef<HTMLButtonElement>(null);
    const painel = useRef<HTMLDivElement>(null);
    const campoBusca = useRef<HTMLInputElement>(null);
    const [aberto, setAberto] = useState(false);
    const [busca, setBusca] = useState('');
    const [indice, setIndice] = useState(0);
    const [caixa, setCaixa] = useState<Caixa>({ top: 0, left: 0, width: 0, acima: false });

    const selecionada = opcoes.find((item) => item.value === value);
    const termo = normalizar(busca.trim());
    const lista = termo === '' ? opcoes : opcoes.filter((item) => normalizar(item.label).includes(termo));

    const posicionar = () => {
        const rect = gatilho.current?.getBoundingClientRect();
        if (!rect) {
            return;
        }

        const espacoAbaixo = window.innerHeight - rect.bottom;
        setCaixa({
            top: espacoAbaixo < 240 && rect.top > espacoAbaixo ? rect.top - 4 : rect.bottom + 4,
            left: rect.left,
            width: rect.width,
            acima: espacoAbaixo < 240 && rect.top > espacoAbaixo,
        });
    };

    const fechar = () => {
        setAberto(false);
        setBusca('');
        setIndice(0);
    };

    const escolher = (valor: string) => {
        onChange(valor);
        fechar();
        gatilho.current?.focus();
    };

    const abrir = () => {
        setBusca('');
        setIndice(Math.max(0, opcoes.findIndex((item) => item.value === value)));
        setAberto(true);
    };

    useEffect(() => {
        if (!aberto) {
            return;
        }

        posicionar();
        const toque = window.matchMedia('(pointer: coarse)').matches;
        if (!toque) {
            campoBusca.current?.focus();
        }

        const reposicionar = () => posicionar();
        const fora = (event: MouseEvent) => {
            const alvo = event.target as Node;
            if (painel.current?.contains(alvo) || gatilho.current?.contains(alvo)) {
                return;
            }
            event.preventDefault();
            event.stopPropagation();
            fechar();
        };

        const escapar = (event: KeyboardEvent) => {
            if (event.key !== 'Escape') {
                return;
            }
            event.preventDefault();
            event.stopPropagation();
            fechar();
            gatilho.current?.focus();
        };

        window.addEventListener('resize', reposicionar);
        window.addEventListener('scroll', reposicionar, true);
        document.addEventListener('mousedown', fora);
        document.addEventListener('keydown', escapar, true);

        return () => {
            window.removeEventListener('resize', reposicionar);
            window.removeEventListener('scroll', reposicionar, true);
            document.removeEventListener('mousedown', fora);
            document.removeEventListener('keydown', escapar, true);
        };
    }, [aberto]);

    useEffect(() => {
        setIndice(0);
    }, [busca]);

    useEffect(() => {
        if (!aberto) {
            return;
        }
        painel.current?.querySelector<HTMLElement>('[data-ativo="true"]')?.scrollIntoView({ block: 'nearest' });
    }, [indice, aberto]);

    const tecla = (event: ReactKeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            fechar();
            gatilho.current?.focus();
            return;
        }
        if (event.key === 'ArrowDown') {
            event.preventDefault();
            setIndice((atual) => Math.min(atual + 1, Math.max(lista.length - 1, 0)));
            return;
        }
        if (event.key === 'ArrowUp') {
            event.preventDefault();
            setIndice((atual) => Math.max(atual - 1, 0));
            return;
        }
        if (event.key === 'Enter') {
            event.preventDefault();
            const item = lista[indice];
            if (item) {
                escolher(item.value);
            }
        }
    };

    return (
        <>
            <button
                ref={gatilho}
                id={id}
                type="button"
                aria-haspopup="listbox"
                aria-expanded={aberto}
                aria-controls={listaId}
                className="mt-1 flex h-10 w-full items-center justify-between gap-2 rounded-md border border-input bg-background px-3 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                onClick={() => (aberto ? fechar() : abrir())}
            >
                <span className={cn('truncate', selecionada ? 'text-foreground' : 'text-muted-foreground')}>
                    {selecionada?.label ?? placeholder}
                </span>
                <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
            </button>
            {aberto
                ? createPortal(
                      <div
                          ref={painel}
                          className="fixed z-[80] overflow-hidden rounded-md border border-border bg-card shadow-lg"
                          style={{
                              top: caixa.top,
                              left: caixa.left,
                              width: caixa.width,
                              transform: caixa.acima ? 'translateY(-100%)' : undefined,
                          }}
                      >
                          <div className="border-b border-border p-2">
                              <div className="relative">
                                  <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                  <input
                                      ref={campoBusca}
                                      value={busca}
                                      placeholder={buscaPlaceholder}
                                      className="h-9 w-full rounded-md border border-input bg-background pl-8 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                      onChange={(event) => setBusca(event.target.value)}
                                      onKeyDown={tecla}
                                  />
                              </div>
                          </div>
                          {lista.length === 0 ? (
                              <p className="px-3 py-3 text-sm text-muted-foreground">Nenhum resultado.</p>
                          ) : (
                              <ul id={listaId} role="listbox" className="max-h-52 overflow-y-auto p-1">
                                  {lista.map((item, index) => (
                                      <li key={item.value}>
                                          <button
                                              type="button"
                                              role="option"
                                              aria-selected={item.value === value}
                                              data-ativo={index === indice}
                                              className={cn(
                                                  'flex w-full rounded-sm px-2 py-2 text-left text-sm text-foreground',
                                                  index === indice && 'bg-accent',
                                                  item.value === value && 'font-medium',
                                              )}
                                              onMouseEnter={() => setIndice(index)}
                                              onClick={() => escolher(item.value)}
                                          >
                                              {item.label}
                                          </button>
                                      </li>
                                  ))}
                              </ul>
                          )}
                      </div>,
                      document.body,
                  )
                : null}
        </>
    );
}
