export type Faixa = {
    id: number;
    dia_semana: number;
    dia: string;
    hora_inicio: string;
    hora_fim: string;
};

export type Agendamento = {
    id: number;
    aluno_id: number;
    aluno: string;
    data: string;
    data_exibicao: string;
    hora_inicio: string;
    hora_fim: string;
    futuro: boolean;
};

export type Slot = {
    hora_inicio: string;
    hora_fim: string;
    estado: 'disponivel' | 'ocupado' | 'bloqueado' | 'encerrado';
    agendamento: Agendamento | null;
};

export type Bloqueio = {
    id: number;
    data: string;
    data_exibicao: string;
    dia_inteiro: boolean;
    hora_inicio: string | null;
    hora_fim: string | null;
    motivo: string;
};

export type BloqueioSemana = {
    id: number;
    dia_semana: number;
    dia: string;
    hora_inicio: string;
    hora_fim: string;
    motivo: string;
};

export type Livre = {
    data: string;
    hora_inicio: string;
    hora_fim: string;
};

export type DiaSemana = {
    id: number;
    nome: string;
};

export function minutos(hora: string): number {
    const [horas, mins] = hora.split(':').map(Number);

    return horas * 60 + mins;
}

export function dataParaExibicao(valor: string): string {
    const [ano, mes, dia] = valor.split('-');

    return `${dia}/${mes}/${ano}`;
}

export function diaPorExtenso(valor: string): string {
    const [ano, mes, dia] = valor.split('-').map(Number);
    const texto = new Intl.DateTimeFormat('pt-BR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(new Date(ano, mes - 1, dia));

    return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function faixaMenorQueDuracao(inicio: string, fim: string, duracao: number): boolean {
    return minutos(fim) - minutos(inicio) < duracao;
}

export const AVISO_FAIXA_CURTA = 'Esta faixa é menor que a duração da avaliação e não gera horário.';
