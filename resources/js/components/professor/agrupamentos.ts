export const agrupamentosTreino = [
    { value: 'Abdomen', label: 'Abdômen' },
    { value: 'Biceps', label: 'Biceps' },
    { value: 'Costas', label: 'Costas' },
    { value: 'Triceps', label: 'Triceps' },
    { value: 'Panturrilha', label: 'Panturrilha' },
    { value: 'Peito', label: 'Peito' },
    { value: 'Ombro', label: 'Ombro' },
    { value: 'Glúteo', label: 'Glúteo' },
    { value: 'Posterior Coxa', label: 'Posterior Coxa' },
    { value: 'Quadriceps', label: 'Quadriceps' },
];

export const agrupamentosCadastro = [
    agrupamentosTreino[0],
    { value: 'Antebraço', label: 'Antebraço' },
    ...agrupamentosTreino.slice(1),
];

export const niveis = [
    { value: '1', label: 'Iniciante' },
    { value: '2', label: 'Intermediario' },
    { value: '3', label: 'Avançado' },
];

export const selectClass =
    'mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';
