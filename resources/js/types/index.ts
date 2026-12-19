export type AuthUser = {
    id: number;
    name: string;
    email: string;
    tipo_usuario: number;
    treino_adicional: boolean;
};

export type AlertaTroca = {
    id: number;
    nome: string;
    data_troca: string;
    situacao: 'atrasado' | 'hoje' | 'em_breve';
    rotulo: string;
};

export type AgendamentoAvaliacaoAviso = {
    id: number;
    data: string;
    data_exibicao: string;
    hora_inicio: string;
    hora_fim: string;
};

export type MensalidadeAtrasadaAviso = {
    vencimento: string;
};

export type AlertaMensalidade = {
    id: number;
    nome: string;
    vencimento: string;
};

export type AlertaAvaliacao = {
    id: number;
    aluno_id: number;
    nome: string;
    data: string;
    data_exibicao: string;
    hora_inicio: string;
    hora_fim: string;
};

export type SharedProps = {
    auth: {
        user: AuthUser | null;
    };
    flash: {
        mensagemSucesso: string | null;
        status: string | null;
    };
    alertasTroca: AlertaTroca[];
    agendamentoAvaliacao: AgendamentoAvaliacaoAviso | null;
    mensalidadeAtrasada: MensalidadeAtrasadaAviso | null;
    alertasMensalidade: AlertaMensalidade[];
    alertasAvaliacao: AlertaAvaliacao[];
    vapidPublicKey: string | null;
};
