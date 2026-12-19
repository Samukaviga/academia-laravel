export function mascaraTelefone(valor: string): string {
    let digitos = valor.replace(/\D/g, '');

    if (digitos.startsWith('55') && (digitos.length === 12 || digitos.length === 13)) {
        digitos = digitos.slice(2);
    }

    digitos = digitos.slice(0, 11);

    if (digitos.length === 0) {
        return '';
    }

    const ddd = digitos.slice(0, 2);

    if (digitos.length <= 2) {
        return `(${digitos}`;
    }

    if (digitos.length <= 6) {
        return `(${ddd}) ${digitos.slice(2)}`;
    }

    if (digitos.length <= 10) {
        return `(${ddd}) ${digitos.slice(2, 6)}-${digitos.slice(6)}`;
    }

    return `(${ddd}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
}
