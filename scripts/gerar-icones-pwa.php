<?php

declare(strict_types=1);

if (! extension_loaded('gd')) {
    fwrite(STDERR, "A extensão GD do PHP é necessária para gerar os ícones.\n");
    exit(1);
}

$origem = dirname(__DIR__).'/public/logo/logo-academia.png';
$destinoDir = dirname(__DIR__).'/public/icons';

if (! is_file($origem)) {
    fwrite(STDERR, "Logo não encontrado: {$origem}\n");
    exit(1);
}

if (! is_dir($destinoDir) && ! mkdir($destinoDir, 0755, true) && ! is_dir($destinoDir)) {
    fwrite(STDERR, "Não foi possível criar {$destinoDir}\n");
    exit(1);
}

$fonte = imagecreatefrompng($origem);
if ($fonte === false) {
    fwrite(STDERR, "Não foi possível ler o logo.\n");
    exit(1);
}

imagealphablending($fonte, true);
imagesavealpha($fonte, true);

$largura = imagesx($fonte);
$altura = imagesy($fonte);

/**
 * @return resource|\GdImage
 */
function tela(int $tamanho)
{
    $imagem = imagecreatetruecolor($tamanho, $tamanho);
    imagealphablending($imagem, false);
    imagesavealpha($imagem, true);
    $preto = imagecolorallocate($imagem, 0, 0, 0);
    imagefilledrectangle($imagem, 0, 0, $tamanho, $tamanho, $preto);
    imagealphablending($imagem, true);

    return $imagem;
}

function gravar($fonte, int $largura, int $altura, int $tamanho, float $ocupacao, string $caminho): void
{
    $tela = tela($tamanho);
    $lado = (int) round($tamanho * $ocupacao);
    $escala = min($lado / $largura, $lado / $altura);
    $dstW = (int) round($largura * $escala);
    $dstH = (int) round($altura * $escala);
    $dstX = (int) round(($tamanho - $dstW) / 2);
    $dstY = (int) round(($tamanho - $dstH) / 2);

    imagecopyresampled($tela, $fonte, $dstX, $dstY, 0, 0, $dstW, $dstH, $largura, $altura);
    imagepng($tela, $caminho);
    imagedestroy($tela);
}

gravar($fonte, $largura, $altura, 192, 0.86, $destinoDir.'/icon-192.png');
gravar($fonte, $largura, $altura, 512, 0.86, $destinoDir.'/icon-512.png');
gravar($fonte, $largura, $altura, 512, 0.64, $destinoDir.'/icon-512-maskable.png');
gravar($fonte, $largura, $altura, 180, 0.86, $destinoDir.'/apple-touch-icon.png');

imagedestroy($fonte);

echo "Ícones PWA gravados em public/icons.\n";
