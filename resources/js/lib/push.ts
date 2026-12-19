function tokenCsrf(): string {
    const match = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/);

    return match ? decodeURIComponent(match[1]) : '';
}

function chaveParaBytes(chave: string): Uint8Array {
    const padding = '='.repeat((4 - (chave.length % 4)) % 4);
    const bruto = (chave + padding).replace(/-/g, '+').replace(/_/g, '/');
    const saida = atob(bruto);
    const bytes = new Uint8Array(saida.length);

    for (let i = 0; i < saida.length; i += 1) {
        bytes[i] = saida.charCodeAt(i);
    }

    return bytes;
}

function pedidoJson(method: string, corpo: unknown): Promise<Response> {
    return fetch('/push/inscricao', {
        method,
        credentials: 'same-origin',
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            'X-XSRF-TOKEN': tokenCsrf(),
        },
        body: JSON.stringify(corpo),
    });
}

export function pushDisponivel(): boolean {
    return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
}

export async function inscreverPush(chavePublica: string): Promise<boolean> {
    if (!pushDisponivel() || !chavePublica) {
        return false;
    }

    const permissao = await Notification.requestPermission();

    if (permissao !== 'granted') {
        return false;
    }

    const registro = await navigator.serviceWorker.ready;
    const atual = await registro.pushManager.getSubscription();
    const inscricao =
        atual ??
        (await registro.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: chaveParaBytes(chavePublica),
        }));

    const json = inscricao.toJSON();

    if (!json.endpoint || !json.keys?.p256dh || !json.keys?.auth) {
        return false;
    }

    const resposta = await pedidoJson('POST', {
        endpoint: json.endpoint,
        keys: {
            p256dh: json.keys.p256dh,
            auth: json.keys.auth,
        },
    });

    return resposta.ok;
}

export async function renovarInscricaoPush(chavePublica: string): Promise<void> {
    if (!pushDisponivel() || !chavePublica || Notification.permission !== 'granted') {
        return;
    }

    try {
        await inscreverPush(chavePublica);
    } catch {
        // Sem inscrição o sino em tela continua igual.
    }
}

export async function apagarInscricaoPush(): Promise<void> {
    if (!('serviceWorker' in navigator)) {
        return;
    }

    try {
        const registro = await navigator.serviceWorker.getRegistration();
        const inscricao = await registro?.pushManager.getSubscription();

        if (!inscricao) {
            return;
        }

        await pedidoJson('DELETE', { endpoint: inscricao.endpoint });
        await inscricao.unsubscribe();
    } catch {
        // O logout segue mesmo se o aparelho não conseguir cancelar a inscrição.
    }
}
