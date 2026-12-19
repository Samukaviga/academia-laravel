<?php

namespace App\Support;

use Carbon\Carbon;

class AvaliacaoFisicaHorario
{
    public const HORIZONTE_DIAS = 60;

    /** @var list<string> */
    public const DIAS = [
        1 => 'Segunda',
        2 => 'Terça',
        3 => 'Quarta',
        4 => 'Quinta',
        5 => 'Sexta',
        6 => 'Sábado',
        7 => 'Domingo',
    ];

    public function hoje(): Carbon
    {
        return Carbon::today();
    }

    public function fimHorizonte(): Carbon
    {
        return $this->hoje()->copy()->addDays(self::HORIZONTE_DIAS);
    }

    public function dataConsulta(?string $data): Carbon
    {
        $hoje = $this->hoje();

        if (! is_string($data) || ! preg_match('/^\d{4}-\d{2}-\d{2}$/', $data)) {
            return $hoje;
        }

        try {
            $escolhida = Carbon::createFromFormat('Y-m-d', $data)->startOfDay();
        } catch (\Throwable) {
            return $hoje;
        }

        if ($escolhida->format('Y-m-d') !== $data) {
            return $hoje;
        }

        if ($escolhida->lt($hoje) || $escolhida->gt($this->fimHorizonte())) {
            return $hoje;
        }

        return $escolhida;
    }

    public function hora(mixed $valor): string
    {
        if ($valor instanceof Carbon) {
            return $valor->format('H:i');
        }

        $texto = substr((string) $valor, 0, 5);

        return preg_match('/^\d{2}:\d{2}$/', $texto) ? $texto : '';
    }

    public function minutos(string $hora): int
    {
        [$h, $m] = array_map('intval', explode(':', $hora));

        return ($h * 60) + $m;
    }

    public function horaDeMinutos(int $minutos): string
    {
        return sprintf('%02d:%02d', intdiv($minutos, 60), $minutos % 60);
    }

    public function horaBanco(string $hora): string
    {
        return $this->hora($hora).':00';
    }

    public function intervalosSobrepoem(string $inicioA, string $fimA, string $inicioB, string $fimB): bool
    {
        return $this->minutos($inicioA) < $this->minutos($fimB)
            && $this->minutos($inicioB) < $this->minutos($fimA);
    }

    public function jaComecou(string $data, string $horaInicio): bool
    {
        return Carbon::parse($data.' '.$horaInicio)->lte(now());
    }
}
