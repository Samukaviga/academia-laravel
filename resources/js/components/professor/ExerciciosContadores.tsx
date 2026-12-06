import { CheckCircle2, CircleOff, Dumbbell } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ContadoresExercicios = {
    total: number;
    ativos: number;
    inativos: number;
};

const itens = [
    {
        key: 'total' as const,
        rotulo: 'Total',
        icon: Dumbbell,
        iconBg: 'bg-primary/10',
        iconColor: 'text-primary',
        valueColor: 'text-foreground',
    },
    {
        key: 'ativos' as const,
        rotulo: 'Ativos',
        icon: CheckCircle2,
        iconBg: 'bg-success/10',
        iconColor: 'text-success',
        valueColor: 'text-success',
    },
    {
        key: 'inativos' as const,
        rotulo: 'Inativos',
        icon: CircleOff,
        iconBg: 'bg-amber-500/10',
        iconColor: 'text-amber-600 dark:text-amber-400',
        valueColor: 'text-amber-600 dark:text-amber-400',
    },
];

export function ExerciciosContadores({ contadores }: { contadores: ContadoresExercicios }) {
    return (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
            {itens.map((item) => {
                const Icon = item.icon;

                return (
                    <div
                        key={item.key}
                        className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 shadow-sm sm:gap-4"
                    >
                        <div className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12', item.iconBg)}>
                            <Icon className={cn('h-5 w-5 sm:h-6 sm:w-6', item.iconColor)} />
                        </div>
                        <div className="min-w-0">
                            <p className="text-sm text-muted-foreground">{item.rotulo}</p>
                            <p className={cn('text-2xl font-bold tabular-nums', item.valueColor)}>
                                {contadores[item.key].toLocaleString('pt-BR')}
                            </p>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
