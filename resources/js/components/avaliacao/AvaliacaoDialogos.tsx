import type { FormEvent } from 'react';
import { AvaliacaoDialog } from '@/components/avaliacao/AvaliacaoDialog';
import { AVISO_FAIXA_CURTA, dataParaExibicao, faixaMenorQueDuracao, type Agendamento, type Bloqueio, type DiaSemana, type Faixa, type Livre, type Slot } from '@/components/avaliacao/tipos';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Input } from '@/components/ui/input';
import { InputError } from '@/components/ui/input-error';
import { Label } from '@/components/ui/label';
import { SearchSelect } from '@/components/ui/search-select';
import { Select } from '@/components/ui/select';

type Erros = Partial<Record<string, string>>;

type FormFaixa = {
    data: { dia_semana: number; hora_inicio: string; hora_fim: string };
    errors: Erros;
    processing: boolean;
    setData: (campo: 'dia_semana' | 'hora_inicio' | 'hora_fim', valor: string | number) => void;
};

type FormBloqueio = {
    data: { data: string; dia_inteiro: boolean; hora_inicio: string; hora_fim: string; motivo: string };
    errors: Erros;
    processing: boolean;
    setData: (campo: 'data' | 'dia_inteiro' | 'hora_inicio' | 'hora_fim' | 'motivo', valor: string | boolean) => void;
    post: (url: string, opcoes: object) => void;
};

type FormMarcar = {
    data: { aluno_id: string };
    errors: Erros;
    processing: boolean;
    setData: (campo: 'aluno_id', valor: string) => void;
    post: (url: string, opcoes: object) => void;
};

type FormReagendar = {
    data: { data: string; hora_inicio: string };
    errors: Erros;
    processing: boolean;
    setData: (campo: 'data' | 'hora_inicio', valor: string) => void;
    put: (url: string, opcoes: object) => void;
};

type Props = {
    data: string;
    dataMin: string;
    dataMax: string;
    duracao: number;
    dias: DiaSemana[];
    alunos: { id: number; nome: string }[];
    livresDaData: Livre[];
    carregandoLivres: boolean;
    visita: object;
    propsBloqueio: readonly string[];
    propsAgenda: readonly string[];
    faixaDialogo: Faixa | 'nova' | null;
    bloqueioAberto: boolean;
    marcando: Slot | null;
    reagendando: Agendamento | null;
    cancelando: Agendamento | null;
    excluindoFaixa: Faixa | null;
    excluindoBloqueio: Bloqueio | null;
    confirmando: boolean;
    formFaixa: FormFaixa;
    formBloqueio: FormBloqueio;
    formMarcar: FormMarcar;
    formReagendar: FormReagendar;
    onSalvarFaixa: (event: FormEvent) => void;
    onFecharFaixa: () => void;
    onFecharBloqueio: () => void;
    onFecharMarcar: () => void;
    onFecharReagendar: () => void;
    onConfirmarCancelamento: () => void;
    onConfirmarRemoverFaixa: () => void;
    onConfirmarRemoverBloqueio: () => void;
    onFecharConfirmacao: () => void;
};

export function AvaliacaoDialogos({
    data,
    dataMin,
    dataMax,
    duracao,
    dias,
    alunos,
    livresDaData,
    carregandoLivres,
    visita,
    propsBloqueio,
    propsAgenda,
    faixaDialogo,
    bloqueioAberto,
    marcando,
    reagendando,
    cancelando,
    excluindoFaixa,
    excluindoBloqueio,
    confirmando,
    formFaixa,
    formBloqueio,
    formMarcar,
    formReagendar,
    onSalvarFaixa,
    onFecharFaixa,
    onFecharBloqueio,
    onFecharMarcar,
    onFecharReagendar,
    onConfirmarCancelamento,
    onConfirmarRemoverFaixa,
    onConfirmarRemoverBloqueio,
    onFecharConfirmacao,
}: Props) {
    const faixaCurta = faixaMenorQueDuracao(formFaixa.data.hora_inicio, formFaixa.data.hora_fim, duracao);

    return (
        <>
            <AvaliacaoDialog
                aberto={faixaDialogo !== null}
                titulo={faixaDialogo === 'nova' ? 'Nova faixa' : 'Editar faixa'}
                rotuloConfirmar={faixaDialogo === 'nova' ? 'Incluir' : 'Salvar'}
                rotuloProcessando={faixaDialogo === 'nova' ? 'Incluindo...' : 'Salvando...'}
                processando={formFaixa.processing}
                onSubmit={onSalvarFaixa}
                onFechar={onFecharFaixa}
            >
                <div>
                    <Label htmlFor="faixa-dia">Dia da semana</Label>
                    <Select
                        id="faixa-dia"
                        value={formFaixa.data.dia_semana}
                        onChange={(event) => formFaixa.setData('dia_semana', Number(event.target.value))}
                    >
                        {dias.map((diaSemana) => (
                            <option key={diaSemana.id} value={diaSemana.id}>
                                {diaSemana.nome}
                            </option>
                        ))}
                    </Select>
                    <InputError message={formFaixa.errors.dia_semana} />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <Label htmlFor="faixa-inicio">Início</Label>
                        <Input
                            id="faixa-inicio"
                            type="time"
                            className="mt-1.5"
                            value={formFaixa.data.hora_inicio}
                            onChange={(event) => formFaixa.setData('hora_inicio', event.target.value)}
                            required
                        />
                        <InputError message={formFaixa.errors.hora_inicio} />
                    </div>
                    <div>
                        <Label htmlFor="faixa-fim">Fim</Label>
                        <Input
                            id="faixa-fim"
                            type="time"
                            className="mt-1.5"
                            value={formFaixa.data.hora_fim}
                            onChange={(event) => formFaixa.setData('hora_fim', event.target.value)}
                            required
                        />
                        <InputError message={formFaixa.errors.hora_fim} />
                    </div>
                </div>
                {faixaCurta ? <p className="text-sm text-destructive">{AVISO_FAIXA_CURTA}</p> : null}
            </AvaliacaoDialog>

            <AvaliacaoDialog
                aberto={bloqueioAberto}
                titulo="Novo bloqueio"
                rotuloConfirmar="Incluir"
                processando={formBloqueio.processing}
                onSubmit={(event) => {
                    event.preventDefault();
                    formBloqueio.post('/professor/avaliacao-fisica/bloqueios', {
                        ...visita,
                        only: [...propsBloqueio],
                        onSuccess: onFecharBloqueio,
                    });
                }}
                onFechar={onFecharBloqueio}
            >
                <div>
                    <Label htmlFor="bloqueio-data">Data</Label>
                    <Input
                        id="bloqueio-data"
                        type="date"
                        min={dataMin}
                        className="mt-1.5"
                        value={formBloqueio.data.data}
                        onChange={(event) => formBloqueio.setData('data', event.target.value)}
                        required
                    />
                    <InputError message={formBloqueio.errors.data} />
                </div>
                <label className="flex items-center gap-2 text-sm text-foreground">
                    <input
                        type="checkbox"
                        checked={formBloqueio.data.dia_inteiro}
                        onChange={(event) => formBloqueio.setData('dia_inteiro', event.target.checked)}
                    />
                    Dia inteiro
                </label>
                {formBloqueio.data.dia_inteiro ? null : (
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <Label htmlFor="bloqueio-inicio">Início</Label>
                            <Input
                                id="bloqueio-inicio"
                                type="time"
                                className="mt-1.5"
                                value={formBloqueio.data.hora_inicio}
                                onChange={(event) => formBloqueio.setData('hora_inicio', event.target.value)}
                                required
                            />
                            <InputError message={formBloqueio.errors.hora_inicio} />
                        </div>
                        <div>
                            <Label htmlFor="bloqueio-fim">Fim</Label>
                            <Input
                                id="bloqueio-fim"
                                type="time"
                                className="mt-1.5"
                                value={formBloqueio.data.hora_fim}
                                onChange={(event) => formBloqueio.setData('hora_fim', event.target.value)}
                                required
                            />
                            <InputError message={formBloqueio.errors.hora_fim} />
                        </div>
                    </div>
                )}
                <div>
                    <Label htmlFor="bloqueio-motivo">Motivo</Label>
                    <Input
                        id="bloqueio-motivo"
                        className="mt-1.5"
                        maxLength={120}
                        value={formBloqueio.data.motivo}
                        onChange={(event) => formBloqueio.setData('motivo', event.target.value)}
                    />
                    <InputError message={formBloqueio.errors.motivo} />
                </div>
            </AvaliacaoDialog>

            <AvaliacaoDialog
                aberto={marcando !== null}
                titulo="Marcar avaliação"
                rotuloConfirmar="Agendar"
                processando={formMarcar.processing}
                onSubmit={(event) => {
                    event.preventDefault();
                    formMarcar.post('/professor/avaliacao-fisica/agendamentos', {
                        ...visita,
                        only: [...propsAgenda],
                        onSuccess: onFecharMarcar,
                    });
                }}
                onFechar={onFecharMarcar}
            >
                <p className="text-sm text-muted-foreground">
                    {marcando ? `${dataParaExibicao(data)} · ${marcando.hora_inicio}–${marcando.hora_fim}` : ''}
                </p>
                <div>
                    <Label htmlFor="marcar-aluno">Aluno</Label>
                    <div className="mt-1.5">
                        <SearchSelect
                            id="marcar-aluno"
                            value={formMarcar.data.aluno_id}
                            placeholder="Escolha o aluno"
                            buscaPlaceholder="Buscar aluno"
                            opcoes={alunos.map((aluno) => ({ value: String(aluno.id), label: aluno.nome }))}
                            onChange={(valor) => formMarcar.setData('aluno_id', valor)}
                        />
                    </div>
                    <InputError message={formMarcar.errors.aluno_id} />
                    <InputError message={formMarcar.errors.hora_inicio} />
                    <InputError message={formMarcar.errors.data} />
                </div>
            </AvaliacaoDialog>

            <AvaliacaoDialog
                aberto={reagendando !== null}
                titulo="Reagendar avaliação"
                rotuloConfirmar="Reagendar"
                processando={formReagendar.processing}
                onSubmit={(event) => {
                    event.preventDefault();
                    if (!reagendando) {
                        return;
                    }
                    formReagendar.put(`/professor/avaliacao-fisica/agendamentos/${reagendando.id}/reagendar`, {
                        ...visita,
                        only: [...propsAgenda],
                        onSuccess: onFecharReagendar,
                    });
                }}
                onFechar={onFecharReagendar}
            >
                <p className="text-sm text-muted-foreground">{reagendando ? reagendando.aluno : ''}</p>
                <div>
                    <Label htmlFor="reagendar-data">Nova data</Label>
                    <Input
                        id="reagendar-data"
                        type="date"
                        min={dataMin}
                        max={dataMax}
                        className="mt-1.5"
                        value={formReagendar.data.data}
                        onChange={(event) => {
                            formReagendar.setData('data', event.target.value);
                            formReagendar.setData('hora_inicio', '');
                        }}
                        required
                    />
                    <InputError message={formReagendar.errors.data} />
                </div>
                <div>
                    <Label htmlFor="reagendar-hora">Horário livre</Label>
                    <Select
                        id="reagendar-hora"
                        value={formReagendar.data.hora_inicio}
                        onChange={(event) => formReagendar.setData('hora_inicio', event.target.value)}
                        required
                        disabled={carregandoLivres}
                    >
                        <option value="">{carregandoLivres ? 'Carregando horários...' : 'Escolha o horário'}</option>
                        {livresDaData.map((livre) => (
                            <option key={`${livre.data}-${livre.hora_inicio}`} value={livre.hora_inicio}>
                                {livre.hora_inicio}–{livre.hora_fim}
                            </option>
                        ))}
                    </Select>
                    <InputError message={formReagendar.errors.hora_inicio} />
                    <InputError message={formReagendar.errors.agendamento} />
                </div>
            </AvaliacaoDialog>

            <ConfirmDialog
                aberto={cancelando !== null}
                titulo="Cancelar avaliação"
                descricao={cancelando ? `Cancelar a avaliação de ${cancelando.aluno}?` : ''}
                rotuloConfirmar="Cancelar avaliação"
                rotuloProcessando="Cancelando..."
                destrutivo
                processando={confirmando}
                onFechar={onFecharConfirmacao}
                onConfirmar={onConfirmarCancelamento}
            />

            <ConfirmDialog
                aberto={excluindoFaixa !== null}
                titulo="Remover faixa"
                descricao={excluindoFaixa ? `Remover a faixa ${excluindoFaixa.hora_inicio}–${excluindoFaixa.hora_fim}?` : ''}
                rotuloConfirmar="Remover"
                rotuloProcessando="Removendo..."
                destrutivo
                processando={confirmando}
                onFechar={onFecharConfirmacao}
                onConfirmar={onConfirmarRemoverFaixa}
            />

            <ConfirmDialog
                aberto={excluindoBloqueio !== null}
                titulo="Remover bloqueio"
                descricao={excluindoBloqueio ? `Remover o bloqueio de ${excluindoBloqueio.data_exibicao}?` : ''}
                rotuloConfirmar="Remover"
                rotuloProcessando="Removendo..."
                destrutivo
                processando={confirmando}
                onFechar={onFecharConfirmacao}
                onConfirmar={onConfirmarRemoverBloqueio}
            />
        </>
    );
}
