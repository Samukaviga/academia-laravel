<?php

namespace App\Support;

use App\Models\CanalComunicacao;
use Illuminate\Http\Request;

class CanaisComunicacao
{
    public const CAMPOS = [
        'whatsapp',
        'telefone',
        'email',
        'instagram',
        'facebook',
        'tiktok',
        'youtube',
        'site',
    ];

    public const TOTAL = 8;

    /**
     * @return array<string, string>
     */
    public function valores(): array
    {
        $registro = CanalComunicacao::query()->first();
        $valores = [];

        foreach (self::CAMPOS as $campo) {
            $valores[$campo] = trim((string) ($registro?->{$campo} ?? ''));
        }

        $valores['whatsapp'] = $this->exibirTelefone($valores['whatsapp']);
        $valores['telefone'] = $this->exibirTelefone($valores['telefone']);

        return $valores;
    }

    public function preenchidos(): int
    {
        return count(array_filter($this->valores(), fn (string $valor) => $valor !== ''));
    }

    /**
     * @return list<array{chave: string, rotulo: string, valor: string, href: string, externo: bool}>
     */
    public function paraAluno(): array
    {
        $valores = $this->valores();
        $itens = [];

        foreach ($this->catalogo() as $campo => $meta) {
            $valor = $valores[$campo];

            if ($valor === '') {
                continue;
            }

            $itens[] = [
                'chave' => $campo,
                'rotulo' => $meta['rotulo'],
                'valor' => $valor,
                'href' => $this->href($campo, $valor),
                'externo' => $meta['externo'],
            ];
        }

        return $itens;
    }

    /**
     * @return array<string, string|null>
     */
    public function validar(Request $request): array
    {
        $limpo = [];

        foreach (self::CAMPOS as $campo) {
            $texto = trim((string) $request->input($campo, ''));
            $limpo[$campo] = $texto === '' ? null : $texto;
        }

        $limpo['whatsapp'] = $this->normalizarTelefone($limpo['whatsapp']);
        $limpo['telefone'] = $this->normalizarTelefone($limpo['telefone']);

        $request->merge($limpo);

        $telefone = ['nullable', 'string', 'regex:/^\(\d{2}\) \d{4}-\d{4}$|^\(\d{2}\) \d{5}-\d{4}$/'];
        $url = ['nullable', 'string', 'max:255', 'url:http,https'];

        return $request->validate([
            'whatsapp' => $telefone,
            'telefone' => $telefone,
            'email' => ['nullable', 'string', 'max:255', 'email'],
            'instagram' => $url,
            'facebook' => $url,
            'tiktok' => $url,
            'youtube' => $url,
            'site' => $url,
        ], [
            'whatsapp.regex' => 'Informe o WhatsApp com DDD e número.',
            'telefone.regex' => 'Informe o telefone com DDD e número.',
            'email.email' => 'Informe um e-mail válido.',
            'email.max' => 'O e-mail pode ter no máximo 255 caracteres.',
            'instagram.url' => 'Informe a URL do Instagram com http ou https.',
            'instagram.max' => 'A URL do Instagram pode ter no máximo 255 caracteres.',
            'facebook.url' => 'Informe a URL do Facebook com http ou https.',
            'facebook.max' => 'A URL do Facebook pode ter no máximo 255 caracteres.',
            'tiktok.url' => 'Informe a URL do TikTok com http ou https.',
            'tiktok.max' => 'A URL do TikTok pode ter no máximo 255 caracteres.',
            'youtube.url' => 'Informe a URL do YouTube com http ou https.',
            'youtube.max' => 'A URL do YouTube pode ter no máximo 255 caracteres.',
            'site.url' => 'Informe a URL do site com http ou https.',
            'site.max' => 'A URL do site pode ter no máximo 255 caracteres.',
        ]);
    }

    /**
     * @param  array<string, string|null>  $dados
     */
    public function gravar(array $dados): void
    {
        $registro = CanalComunicacao::query()->first() ?? new CanalComunicacao;

        foreach (self::CAMPOS as $campo) {
            $registro->{$campo} = $dados[$campo] ?? null;
        }

        $registro->save();
    }

    /**
     * @return array<string, array{rotulo: string, externo: bool}>
     */
    private function catalogo(): array
    {
        return [
            'whatsapp' => ['rotulo' => 'WhatsApp', 'externo' => true],
            'telefone' => ['rotulo' => 'Telefone', 'externo' => false],
            'email' => ['rotulo' => 'E-mail', 'externo' => false],
            'instagram' => ['rotulo' => 'Instagram', 'externo' => true],
            'facebook' => ['rotulo' => 'Facebook', 'externo' => true],
            'tiktok' => ['rotulo' => 'TikTok', 'externo' => true],
            'youtube' => ['rotulo' => 'YouTube', 'externo' => true],
            'site' => ['rotulo' => 'Site', 'externo' => true],
        ];
    }

    private function href(string $campo, string $valor): string
    {
        return match ($campo) {
            'whatsapp' => 'https://wa.me/'.$this->digitosWhatsapp($valor),
            'telefone' => 'tel:'.$this->digitos($valor),
            'email' => 'mailto:'.$valor,
            default => $valor,
        };
    }

    private function digitosWhatsapp(string $valor): string
    {
        $digitos = $this->digitos($valor);

        if (strlen($digitos) === 10 || strlen($digitos) === 11) {
            return '55'.$digitos;
        }

        return $digitos;
    }

    private function digitos(string $valor): string
    {
        return preg_replace('/\D+/', '', $valor) ?? '';
    }

    private function exibirTelefone(string $valor): string
    {
        if ($valor === '') {
            return '';
        }

        $normalizado = $this->normalizarTelefone($valor);

        if ($normalizado !== null && preg_match('/^\(\d{2}\) \d{4}-\d{4}$|^\(\d{2}\) \d{5}-\d{4}$/', $normalizado)) {
            return $normalizado;
        }

        return $valor;
    }

    private function normalizarTelefone(?string $valor): ?string
    {
        if ($valor === null || $valor === '') {
            return null;
        }

        if (! preg_match('/^[0-9+\-\s()]+$/', $valor)) {
            return $valor;
        }

        $digitos = $this->digitos($valor);

        if (str_starts_with($digitos, '55') && (strlen($digitos) === 12 || strlen($digitos) === 13)) {
            $digitos = substr($digitos, 2);
        }

        if (strlen($digitos) > 11) {
            $digitos = substr($digitos, 0, 11);
        }

        if (strlen($digitos) === 10) {
            return sprintf('(%s) %s-%s', substr($digitos, 0, 2), substr($digitos, 2, 4), substr($digitos, 6));
        }

        if (strlen($digitos) === 11) {
            return sprintf('(%s) %s-%s', substr($digitos, 0, 2), substr($digitos, 2, 5), substr($digitos, 7));
        }

        return $valor;
    }
}
