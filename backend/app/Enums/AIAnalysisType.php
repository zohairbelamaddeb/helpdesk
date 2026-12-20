<?php

namespace App\Enums;

enum AIAnalysisType: string
{
    case CLASSIFICATION = 'classification';
    case PRIORITY = 'priority';
    case SENTIMENT = 'sentiment';
    case SUMMARY = 'summary';
    case REPLY_SUGGESTION = 'reply_suggestion';
    case ADMIN_INSIGHTS = 'admin_insights';
}
