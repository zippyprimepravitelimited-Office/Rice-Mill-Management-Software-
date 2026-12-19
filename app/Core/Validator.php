<?php

declare(strict_types=1);

namespace App\Core;

final class Validator
{
    public static function validate(array $data, array $rules): array
    {
        $errors = [];

        foreach ($rules as $field => $fieldRules) {
            $value = $data[$field] ?? null;
            $ruleList = is_string($fieldRules) ? explode('|', $fieldRules) : $fieldRules;
            $label = ucwords(str_replace('_', ' ', $field));

            foreach ($ruleList as $rule) {
                if ($rule === 'required') {
                    if ($value === null || (is_string($value) && trim($value) === '') || $value === []) {
                        $errors[$field] = "{$label} is required.";
                        break;
                    }
                } elseif ($rule === 'nullable') {
                    if ($value === null || (is_string($value) && trim($value) === '')) {
                        break;
                    }
                } elseif ($rule === 'email') {
                    if (!filter_var((string) $value, FILTER_VALIDATE_EMAIL)) {
                        $errors[$field] = 'Enter a valid email address.';
                        break;
                    }
                } elseif ($rule === 'numeric') {
                    if (!is_numeric($value)) {
                        $errors[$field] = "{$label} must be a valid number.";
                        break;
                    }
                } elseif ($rule === 'positive') {
                    if (!is_numeric($value) || (float) $value <= 0) {
                        $errors[$field] = "{$label} must be greater than 0.";
                        break;
                    }
                } elseif ($rule === 'non_negative') {
                    if (!is_numeric($value) || (float) $value < 0) {
                        $errors[$field] = "{$label} cannot be negative.";
                        break;
                    }
                } elseif ($rule === 'phone') {
                    $digits = preg_replace('/[\s\-\+]/', '', (string) $value) ?? '';
                    if ($digits !== '' && !preg_match('/^(91)?[6-9]\d{9}$/', $digits)) {
                        $errors[$field] = 'Enter a valid 10-digit Indian mobile number.';
                        break;
                    }
                } elseif ($rule === 'gstin') {
                    $gst = strtoupper(trim((string) $value));
                    if ($gst !== '' && !preg_match('/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]$/', $gst)) {
                        $errors[$field] = 'Invalid 15-character Indian GSTIN format.';
                        break;
                    }
                } elseif ($rule === 'fssai') {
                    $f = preg_replace('/\s+/', '', (string) $value) ?? '';
                    if ($f !== '' && !preg_match('/^[A-Za-z0-9\-\/]{8,20}$/', $f)) {
                        $errors[$field] = 'Enter a valid FSSAI / Registration number.';
                        break;
                    }
                } elseif (str_starts_with($rule, 'min:')) {
                    $min = (int) substr($rule, 4);
                    if (strlen(trim((string) $value)) < $min) {
                        $errors[$field] = "{$label} must be at least {$min} characters.";
                        break;
                    }
                }
            }
        }

        return $errors;
    }
}
