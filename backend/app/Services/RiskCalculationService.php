<?php

namespace App\Services;

use App\Enums\RiskLevel;

class RiskCalculationService
{
    public static function calculate(int $confidentiality, int $integrity, int $availability): RiskLevel
    {
        $total = $confidentiality + $integrity + $availability;

        if ($total >= 8) {
            return RiskLevel::High;
        } elseif ($total >= 6) {
            return RiskLevel::Medium;
        } else {
            return RiskLevel::Low;
        }
    }

    public static function toArray(): array
    {
        return [
            'Low' => ['min' => 3, 'max' => 5, 'label' => 'Low Risk'],
            'Medium' => ['min' => 6, 'max' => 7, 'label' => 'Medium Risk'],
            'High' => ['min' => 8, 'max' => 9, 'label' => 'High Risk'],
        ];
    }
}
