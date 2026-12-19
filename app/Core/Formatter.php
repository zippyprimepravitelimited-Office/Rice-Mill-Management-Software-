<?php

declare(strict_types=1);

namespace App\Core;

final class Formatter
{
    public static function e(mixed $value): string
    {
        return htmlspecialchars((string) ($value ?? ''), ENT_QUOTES, 'UTF-8');
    }

    public static function inr(float $amount, int $decimals = 2, string $symbol = '₹'): string
    {
        $negative = $amount < 0;
        $abs = abs($amount);
        $formatted = number_format($abs, $decimals, '.', '');
        [$intPart, $decPart] = array_pad(explode('.', $formatted), 2, '');

        if (strlen($intPart) > 3) {
            $lastThree = substr($intPart, -3);
            $rest = substr($intPart, 0, -3);
            $rest = preg_replace('/\B(?=(\d{2})+(?!\d))/', ',', $rest) ?? $rest;
            $intPart = $rest . ',' . $lastThree;
        }

        $result = $symbol . $intPart . ($decimals > 0 ? '.' . $decPart : '');
        return $negative ? '-' . $result : $result;
    }

    public static function ddmmyyyy(?string $dateStr): string
    {
        if ($dateStr === null || trim($dateStr) === '') {
            return '—';
        }
        $clean = substr(trim($dateStr), 0, 10);
        if (preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', $clean, $m)) {
            return "{$m[3]}-{$m[2]}-{$m[1]}";
        }
        if (preg_match('/^(\d{2})-(\d{2})-(\d{4})$/', $clean)) {
            return $clean;
        }
        return $dateStr;
    }

    public static function isoDate(?string $input): string
    {
        if ($input === null || trim($input) === '') {
            return '';
        }
        $clean = substr(trim($input), 0, 10);
        if (preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', $clean, $m)) {
            return checkdate((int) $m[2], (int) $m[3], (int) $m[1]) ? $clean : '';
        }
        if (preg_match('/^(\d{2})-(\d{2})-(\d{4})$/', $clean, $m)) {
            return checkdate((int) $m[2], (int) $m[1], (int) $m[3]) ? "{$m[3]}-{$m[2]}-{$m[1]}" : '';
        }
        return '';
    }

    public static function qtl(float $qty, int $decimals = 2): string
    {
        return number_format($qty, $decimals, '.', ',') . ' Qtl';
    }
}
