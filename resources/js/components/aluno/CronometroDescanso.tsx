import { Pause, Play, RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';

type Fase = 'parado' | 'correndo' | 'pausado';

function formatar(ms: number): string {
    const totalSegundos = Math.floor(Math.max(0, ms) / 1000);
    const minutos = Math.floor(totalSegundos / 60);
    const segundos = totalSegundos % 60;

    return `${String(minutos).padStart(2, '0')}:${String(segundos).padStart(2, '0')}`;
}

export function CronometroDescanso() {
    const [fase, setFase] = useState<Fase>('parado');
    const [exibido, setExibido] = useState(0);
    const acumulado = useRef(0);
    const inicio = useRef<number | null>(null);

    useEffect(() => {
        if (fase !== 'correndo') {
            return;
        }

        const atualizar = () => {
            const desde = inicio.current ?? Date.now();
            setExibido(acumulado.current + (Date.now() - desde));
        };

        atualizar();
        const id = window.setInterval(atualizar, 200);

        return () => window.clearInterval(id);
    }, [fase]);

    const iniciarOuContinuar = () => {
        if (fase === 'correndo') {
            return;
        }

        inicio.current = Date.now();
        setFase('correndo');
    };

    const pausar = () => {
        if (fase !== 'correndo' || inicio.current === null) {
            return;
        }

        acumulado.current += Date.now() - inicio.current;
        inicio.current = null;
        setExibido(acumulado.current);
        setFase('pausado');
    };

    const reiniciar = () => {
        acumulado.current = 0;
        inicio.current = null;
        setExibido(0);
        setFase('parado');
    };

    const correndo = fase === 'correndo';
    const rotulo = correndo ? 'Pausar' : fase === 'pausado' ? 'Continuar' : 'Iniciar';
    const Icone = correndo ? Pause : Play;

    return (
        <section aria-label="Descanso entre séries" className="mt-4 rounded-xl border border-border bg-card p-4 shadow-sm sm:mt-6">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Descanso</p>
            <p className="mt-1 text-5xl font-bold tabular-nums leading-none tracking-tight text-foreground" role="timer">
                {formatar(exibido)}
            </p>
            <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                <Button type="button" className="h-12 text-base" aria-pressed={correndo} onClick={correndo ? pausar : iniciarOuContinuar}>
                    <Icone className="h-4 w-4" />
                    {rotulo}
                </Button>
                <Button type="button" variant="outline" className="h-12 px-4 text-base" disabled={fase === 'parado'} onClick={reiniciar}>
                    <RotateCcw className="h-4 w-4" />
                    Reiniciar
                </Button>
            </div>
        </section>
    );
}
