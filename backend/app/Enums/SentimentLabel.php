<?php

namespace App\Enums;

enum SentimentLabel: string
{
    case POSITIVE = 'positive';
    case NEUTRAL = 'neutral';
    case NEGATIVE = 'negative';
}
