export type AuthUser = {
    id: number;
    name: string;
    email: string;
    tipo_usuario: number;
    treino_adicional: boolean;
};

export type SharedProps = {
    auth: {
        user: AuthUser | null;
    };
    flash: {
        mensagemSucesso: string | null;
        status: string | null;
    };
};
