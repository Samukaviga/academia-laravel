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

export type SharedProps = {
    auth: {
        user: AuthUser | null;
    };
    flash: {
        mensagemSucesso: string | null;
        status: string | null;
    };
    alertasTroca: AlertaTroca[];
};
