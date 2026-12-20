<?php

namespace App\Enums;

enum SubscriptionPlanName: string
{
    case FREE = 'free';
    case PRO = 'pro';
    case ENTERPRISE = 'enterprise';
}
