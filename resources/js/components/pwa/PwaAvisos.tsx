import { usePage } from '@inertiajs/react';
import { Bell, Download, WifiOff, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { inscreverPush, pushDisponivel, renovarInscricaoPush } from '@/lib/push';
import type { SharedProps } from '@/types';

const INSTALACAO_DISPENSADA = 'academia-pwa-instalacao-dispensada';
const PUSH_DISPENSADO = 'academia-pwa-push-dispensado';

type BeforeInstallPromptEvent = Event & {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

function emStandalone(): boolean {
    const iosStandalone = 'standalone' in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone);

    return window.matchMedia('(display-mode: standalone)').matches || iosStandalone;
}

function ehIos(): boolean {
    return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

function instalacaoDispensada(): boolean {
    try {
        return localStorage.getItem(INSTALACAO_DISPENSADA) === '1';
    } catch {
        return false;
    }
}

function pushDispensado(): boolean {
    try {
        return localStorage.getItem(PUSH_DISPENSADO) === '1';
    } catch {
        return false;
    }
}

export function PwaAvisos() {
    const { auth, vapidPublicKey = null } = usePage<SharedProps>().props;
    const autenticado = Boolean(auth.user);
    const [pronto, setPronto] = useState(false);
    const [standalone, setStandalone] = useState(false);
    const [dispensado, setDispensado] = useState(false);
    const [pushOculto, setPushOculto] = useState(false);
    const [ios, setIos] = useState(false);
    const [instalavel, setInstalavel] = useState<BeforeInstallPromptEvent | null>(null);
    const [novaVersao, setNovaVersao] = useState(false);
    const [offline, setOffline] = useState(false);
    const [esperando, setEsperando] = useState<ServiceWorker | null>(null);
    const [permissao, setPermissao] = useState<NotificationPermission | 'indisponivel'>('indisponivel');
    const [ativando, setAtivando] = useState(false);
    const recarregarAoTrocar = useRef(false);

    useEffect(() => {
        setStandalone(emStandalone());
        setDispensado(instalacaoDispensada());
        setPushOculto(pushDispensado());
        setIos(ehIos());
        setOffline(!navigator.onLine);
        setPermissao(pushDisponivel() ? Notification.permission : 'indisponivel');
        setPronto(true);

        const aoFicarOnline = () => setOffline(false);
        const aoFicarOffline = () => setOffline(true);
        const aoPoderInstalar = (event: Event) => {
            event.preventDefault();
            setInstalavel(event as BeforeInstallPromptEvent);
        };
        const aoInstalar = () => {
            setInstalavel(null);
            setStandalone(true);
        };

        window.addEventListener('online', aoFicarOnline);
        window.addEventListener('offline', aoFicarOffline);
        window.addEventListener('beforeinstallprompt', aoPoderInstalar);
        window.addEventListener('appinstalled', aoInstalar);

        return () => {
            window.removeEventListener('online', aoFicarOnline);
            window.removeEventListener('offline', aoFicarOffline);
            window.removeEventListener('beforeinstallprompt', aoPoderInstalar);
            window.removeEventListener('appinstalled', aoInstalar);
        };
    }, []);

    useEffect(() => {
        if (!import.meta.env.PROD || !('serviceWorker' in navigator)) {
            return;
        }

        let cancelado = false;

        const acompanhar = (registro: ServiceWorkerRegistration) => {
            if (registro.waiting && navigator.serviceWorker.controller) {
                setEsperando(registro.waiting);
                setNovaVersao(true);
            }

            registro.addEventListener('updatefound', () => {
                const worker = registro.installing;

                worker?.addEventListener('statechange', () => {
                    if (worker.state === 'installed' && navigator.serviceWorker.controller) {
                        setEsperando(worker);
                        setNovaVersao(true);
                    }
                });
            });
        };

        navigator.serviceWorker.register('/sw.js').then((registro) => {
            if (!cancelado) {
                acompanhar(registro);
            }
        });

        const aoTrocar = () => {
            if (recarregarAoTrocar.current) {
                window.location.reload();
            }
        };
        navigator.serviceWorker.addEventListener('controllerchange', aoTrocar);

        return () => {
            cancelado = true;
            navigator.serviceWorker.removeEventListener('controllerchange', aoTrocar);
        };
    }, []);

    useEffect(() => {
        if (!autenticado || !vapidPublicKey || !import.meta.env.PROD) {
            return;
        }

        void renovarInscricaoPush(vapidPublicKey);
    }, [autenticado, vapidPublicKey]);

    const dispensarInstalacao = () => {
        setDispensado(true);
        try {
            localStorage.setItem(INSTALACAO_DISPENSADA, '1');
        } catch {
            // O aviso some nesta sessão se o armazenamento estiver bloqueado.
        }
    };

    const dispensarPush = () => {
        setPushOculto(true);
        try {
            localStorage.setItem(PUSH_DISPENSADO, '1');
        } catch {
            // O aviso some nesta sessão se o armazenamento estiver bloqueado.
        }
    };

    const instalar = async () => {
        if (!instalavel) {
            return;
        }

        await instalavel.prompt();
        const escolha = await instalavel.userChoice;
        setInstalavel(null);

        if (escolha.outcome === 'accepted') {
            setStandalone(true);
        }
    };

    const ativarPush = async () => {
        if (!vapidPublicKey) {
            return;
        }

        setAtivando(true);

        try {
            const ok = await inscreverPush(vapidPublicKey);
            setPermissao(Notification.permission);

            if (ok) {
                setPushOculto(true);
            }
        } finally {
            setAtivando(false);
        }
    };

    const atualizar = () => {
        recarregarAoTrocar.current = true;
        esperando?.postMessage('SKIP_WAITING');
        setNovaVersao(false);
    };

    const mostrarInstalacao = pronto && !standalone && !dispensado;
    const mostrarPush =
        pronto &&
        autenticado &&
        Boolean(vapidPublicKey) &&
        import.meta.env.PROD &&
        pushDisponivel() &&
        permissao === 'default' &&
        !pushOculto &&
        (!ios || standalone);

    if (!pronto || (!offline && !novaVersao && !mostrarInstalacao && !mostrarPush)) {
        return null;
    }

    return (
        <div className="space-y-3">
            {offline ? (
                <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-foreground">
                    <WifiOff className="mt-0.5 h-4 w-4 shrink-0" />
                    <p>Sem conexão. Entrar, marcar exercício e concluir o treino precisam de internet.</p>
                </div>
            ) : null}

            {novaVersao ? (
                <div className="flex flex-col gap-3 rounded-xl border border-border bg-card px-4 py-3 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-foreground">Nova versão disponível.</p>
                    <Button type="button" className="h-10" onClick={atualizar}>
                        Atualizar
                    </Button>
                </div>
            ) : null}

            {mostrarPush ? (
                <div className="flex flex-col gap-3 rounded-xl border border-border bg-card px-4 py-3 shadow-sm">
                    <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                            <p className="text-sm font-medium text-foreground">Ativar notificações</p>
                            <p className="mt-1 text-sm text-muted-foreground">
                                O celular avisa troca de treino, avaliação física e mensalidade, mesmo com o app fechado.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={dispensarPush}
                            aria-label="Agora não"
                            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Button type="button" className="h-10" onClick={ativarPush} disabled={ativando}>
                            <Bell className="h-4 w-4" />
                            Ativar notificações
                        </Button>
                        <Button type="button" variant="outline" className="h-10" onClick={dispensarPush}>
                            Agora não
                        </Button>
                    </div>
                </div>
            ) : null}

            {mostrarInstalacao ? (
                <div className="flex flex-col gap-3 rounded-xl border border-border bg-card px-4 py-3 shadow-sm">
                    <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                            <p className="text-sm font-medium text-foreground">Instalar o FocusFit</p>
                            {ios ? (
                                <p className="mt-1 text-sm text-muted-foreground">
                                    No iPhone, toque em Compartilhar e depois em Adicionar à Tela de Início.
                                </p>
                            ) : (
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Coloque o app na tela inicial para abrir o treino mais rápido.
                                </p>
                            )}
                        </div>
                        <button
                            type="button"
                            onClick={dispensarInstalacao}
                            aria-label="Agora não"
                            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {instalavel ? (
                            <Button type="button" className="h-10" onClick={instalar}>
                                <Download className="h-4 w-4" />
                                Instalar
                            </Button>
                        ) : null}
                        <Button type="button" variant="outline" className="h-10" onClick={dispensarInstalacao}>
                            Agora não
                        </Button>
                    </div>
                </div>
            ) : null}
        </div>
    );
}
