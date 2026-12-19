<?php

declare(strict_types=1);

namespace App\Core;

/**
 * Standardized Pan-India GST jurisdiction codes, States/UTs, GST CGST+SGST vs IGST tax splits,
 * and standard Indian paddy cultivars.
 */
final class IndiaStandards
{
    private const GST_STATES = [
        '01' => 'Jammu and Kashmir',
        '02' => 'Himachal Pradesh',
        '03' => 'Punjab',
        '04' => 'Chandigarh',
        '05' => 'Uttarakhand',
        '06' => 'Haryana',
        '07' => 'Delhi',
        '08' => 'Rajasthan',
        '09' => 'Uttar Pradesh',
        '10' => 'Bihar',
        '11' => 'Sikkim',
        '12' => 'Arunachal Pradesh',
        '13' => 'Nagaland',
        '14' => 'Manipur',
        '15' => 'Mizoram',
        '16' => 'Tripura',
        '17' => 'Meghalaya',
        '18' => 'Assam',
        '19' => 'West Bengal',
        '20' => 'Jharkhand',
        '21' => 'Odisha',
        '22' => 'Chhattisgarh',
        '23' => 'Madhya Pradesh',
        '24' => 'Gujarat',
        '26' => 'Dadra and Nagar Haveli and Daman and Diu',
        '27' => 'Maharashtra',
        '29' => 'Karnataka',
        '30' => 'Goa',
        '31' => 'Lakshadweep',
        '32' => 'Kerala',
        '33' => 'Tamil Nadu',
        '34' => 'Puducherry',
        '35' => 'Andaman and Nicobar Islands',
        '36' => 'Telangana',
        '37' => 'Andhra Pradesh',
        '38' => 'Ladakh',
    ];

    /** @return list<string> */
    public static function stateNames(): array
    {
        $names = array_values(self::GST_STATES);
        sort($names, SORT_STRING);
        return $names;
    }

    public static function stateCode(?string $stateName, ?string $gstin = null): ?string
    {
        $cleanGstin = strtoupper(trim((string) $gstin));
        if (strlen($cleanGstin) >= 2 && ctype_digit(substr($cleanGstin, 0, 2))) {
            $prefix = substr($cleanGstin, 0, 2);
            if (isset(self::GST_STATES[$prefix])) {
                return $prefix;
            }
        }

        $needle = strtolower(trim((string) $stateName));
        if ($needle === '') {
            return null;
        }
        $aliases = [
            'orissa' => '21',
            'pondicherry' => '34',
            'nct of delhi' => '07',
            'new delhi' => '07',
            'ap' => '37',
            'ts' => '36',
        ];
        if (isset($aliases[$needle])) {
            return $aliases[$needle];
        }

        foreach (self::GST_STATES as $code => $name) {
            if (strtolower($name) === $needle) {
                return str_pad((string) $code, 2, '0', STR_PAD_LEFT);
            }
        }
        return null;
    }

    /**
     * Compute intra-state (CGST + SGST) vs inter-state (IGST) tax breakdown.
     */
    public static function gstBreakdown(float $subtotal, float $gstRatePct, ?string $millState, ?string $buyerState, ?string $buyerGstin = null): array
    {
        $gstTotal = round($subtotal * ($gstRatePct / 100.0), 2);
        $millCode = self::stateCode($millState);
        $buyerCode = self::stateCode($buyerState, $buyerGstin);
        $isInterState = $millCode !== null && $buyerCode !== null && $millCode !== $buyerCode;

        if ($isInterState) {
            return [
                'is_inter_state' => true,
                'cgst_amount' => 0.0,
                'sgst_amount' => 0.0,
                'igst_amount' => $gstTotal,
                'gst_amount' => $gstTotal,
                'grand_total' => round($subtotal + $gstTotal, 2),
            ];
        }

        $half = round($gstTotal / 2.0, 2);
        return [
            'is_inter_state' => false,
            'cgst_amount' => $half,
            'sgst_amount' => round($gstTotal - $half, 2),
            'igst_amount' => 0.0,
            'gst_amount' => $gstTotal,
            'grand_total' => round($subtotal + $gstTotal, 2),
        ];
    }

    /** @return list<array{name: string, code: string, category: string, moisture: float, yield: float}> */
    public static function panIndiaVarieties(): array
    {
        return [
            ['name' => 'Sona Masoori', 'code' => 'SM01', 'category' => 'RAW', 'moisture' => 14.0, 'yield' => 67.0],
            ['name' => 'BPT-5204 (Samba Mahsuri)', 'code' => 'BPT52', 'category' => 'STEAM', 'moisture' => 14.0, 'yield' => 66.5],
            ['name' => 'RNR-15048 (Telangana Sona)', 'code' => 'RNR15', 'category' => 'RAW', 'moisture' => 13.5, 'yield' => 68.0],
            ['name' => 'Basmati 1121 (North India)', 'code' => 'BAS11', 'category' => 'STEAM', 'moisture' => 13.0, 'yield' => 64.0],
            ['name' => 'Pusa Basmati 1509', 'code' => 'PB150', 'category' => 'RAW', 'moisture' => 13.5, 'yield' => 65.0],
            ['name' => 'IR-64 Parboiled', 'code' => 'IR64', 'category' => 'BOILED', 'moisture' => 14.0, 'yield' => 68.5],
            ['name' => 'Swarna (MTU-7029)', 'code' => 'SWR70', 'category' => 'BOILED', 'moisture' => 14.0, 'yield' => 67.5],
            ['name' => 'Ponni Rice (Tamil Nadu)', 'code' => 'PON01', 'category' => 'BOILED', 'moisture' => 14.0, 'yield' => 66.0],
            ['name' => 'HMT Kolam (Maharashtra)', 'code' => 'KOL01', 'category' => 'RAW', 'moisture' => 13.5, 'yield' => 66.5],
            ['name' => 'Gobindobhog (West Bengal)', 'code' => 'GOB01', 'category' => 'RAW', 'moisture' => 13.5, 'yield' => 63.0],
            ['name' => 'Matta Red Rice (Kerala)', 'code' => 'MAT01', 'category' => 'BOILED', 'moisture' => 14.0, 'yield' => 67.0],
        ];
    }
}
