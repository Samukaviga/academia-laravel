import { useEffect, useRef, useState, type PointerEvent } from 'react';
import type { ExercicioTreinoItem } from '@/components/treino/ListaExercicios';

export function useOrdemLista(
    itens: ExercicioTreinoItem[],
    tipo: string,
    persistir: (ids: number[], falhou: () => void) => void,
) {
    const [lista, setLista] = useState(itens);
    const [arrastando, setArrastando] = useState<number | null>(null);
    const listaRef = useRef(itens);
    const arrastandoRef = useRef<number | null>(null);
    const inicioArraste = useRef<ExercicioTreinoItem[] | null>(null);
    const origemPonteiro = useRef<{ x: number; y: number } | null>(null);
    const persistirRef = useRef(persistir);
    listaRef.current = lista;
    persistirRef.current = persistir;

    useEffect(() => {
        if (arrastandoRef.current === null) {
            setLista(itens);
        }
    }, [itens]);

    const aplicarLista = (proxima: ExercicioTreinoItem[]) => {
        const comRotulo = proxima.map((item, index) => ({
            ...item,
            rotulo: `${tipo}${index + 1}`,
        }));
        listaRef.current = comRotulo;
        setLista(comRotulo);

        return comRotulo;
    };

    const gravar = (ids: number[], anterior: ExercicioTreinoItem[]) => {
        persistirRef.current(ids, () => {
            listaRef.current = anterior;
            setLista(anterior);
        });
    };

    const deslocar = (id: number, direcao: -1 | 1) => {
        const atual = listaRef.current;
        const de = atual.findIndex((item) => item.id === id);
        const para = de + direcao;

        if (de < 0 || para < 0 || para >= atual.length) {
            return;
        }

        const proxima = [...atual];
        const [item] = proxima.splice(de, 1);
        proxima.splice(para, 0, item);
        const ordenada = aplicarLista(proxima);
        gravar(
            ordenada.map((exercicio) => exercicio.id),
            atual,
        );
    };

    const moverPara = (id: number, idAlvo: number, antes: boolean) => {
        const atual = listaRef.current;
        const de = atual.findIndex((item) => item.id === id);
        const alvo = atual.findIndex((item) => item.id === idAlvo);

        if (de < 0 || alvo < 0) {
            return;
        }

        let para = antes ? alvo : alvo + 1;

        if (de < para) {
            para -= 1;
        }

        if (de === para) {
            return;
        }

        const proxima = [...atual];
        const [item] = proxima.splice(de, 1);
        proxima.splice(para, 0, item);
        aplicarLista(proxima);
    };

    const iniciarArraste = (event: PointerEvent<HTMLButtonElement>, id: number) => {
        if (event.button !== 0) {
            return;
        }

        event.currentTarget.setPointerCapture(event.pointerId);
        origemPonteiro.current = { x: event.clientX, y: event.clientY };
        inicioArraste.current = listaRef.current;
        arrastandoRef.current = id;
        setArrastando(id);
    };

    const moverArraste = (event: PointerEvent<HTMLButtonElement>) => {
        const id = arrastandoRef.current;
        const origem = origemPonteiro.current;

        if (id === null || origem === null) {
            return;
        }

        if (Math.abs(event.clientY - origem.y) < 8) {
            return;
        }

        const alvo = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-exercicio]');
        const idAlvo = Number(alvo?.getAttribute('data-exercicio'));

        if (!idAlvo || idAlvo === id || !(alvo instanceof HTMLElement)) {
            return;
        }

        const rect = alvo.getBoundingClientRect();
        moverPara(id, idAlvo, event.clientY < rect.top + rect.height / 2);
    };

    const soltarArraste = () => {
        const id = arrastandoRef.current;
        const anterior = inicioArraste.current;
        arrastandoRef.current = null;
        inicioArraste.current = null;
        origemPonteiro.current = null;
        setArrastando(null);

        if (id === null || anterior === null) {
            return;
        }

        const ids = listaRef.current.map((item) => item.id);
        const idsAntes = anterior.map((item) => item.id);

        if (ids.join(',') !== idsAntes.join(',')) {
            gravar(ids, anterior);
        }
    };

    return { lista, arrastando, iniciarArraste, moverArraste, soltarArraste, deslocar };
}
