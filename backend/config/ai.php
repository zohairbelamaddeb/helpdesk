<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Active AI Provider
    |--------------------------------------------------------------------------
    | Only one provider driver ships today ("openai_compatible"), but the
    | AIProviderInterface contract lets you add others (Anthropic, Azure,
    | local inference servers, etc.) without touching any business logic
    | in the AI*Service classes -- they only ever talk to the interface.
    */
    'provider' => env('AI_PROVIDER', 'openai_compatible'),

    'providers' => [
        'openai_compatible' => [
            'api_key' => env('AI_API_KEY'),
            'base_url' => env('AI_BASE_URL', 'https://api.openai.com/v1'),
            'chat_model' => env('AI_CHAT_MODEL', 'gpt-4o-mini'),
            'embedding_model' => env('AI_EMBEDDING_MODEL', 'text-embedding-3-small'),
            'embedding_dimensions' => (int) env('AI_EMBEDDING_DIMENSIONS', 1536),
            'timeout' => (int) env('AI_REQUEST_TIMEOUT', 30),
            'max_retries' => (int) env('AI_MAX_RETRIES', 2),
            'temperature' => (float) env('AI_TEMPERATURE', 0.3),
            'max_output_tokens' => (int) env('AI_MAX_OUTPUT_TOKENS', 800),
        ],
    ],

    /*
    |--------------------------------------------------------------------------
    | Feature toggles
    |--------------------------------------------------------------------------
    | Each AI feature can be independently disabled, on top of the
    | provider-level kill switch (missing API key disables everything).
    */
    'features' => [
        'classification' => (bool) env('AI_FEATURE_CLASSIFICATION', true),
        'priority' => (bool) env('AI_FEATURE_PRIORITY', true),
        'sentiment' => (bool) env('AI_FEATURE_SENTIMENT', true),
        'reply_suggestion' => (bool) env('AI_FEATURE_REPLY_SUGGESTION', true),
        'summarization' => (bool) env('AI_FEATURE_SUMMARIZATION', true),
        'kb_search' => (bool) env('AI_FEATURE_KB_SEARCH', true),
        'resolution_memory' => (bool) env('AI_FEATURE_RESOLUTION_MEMORY', true),
        'admin_insights' => (bool) env('AI_FEATURE_ADMIN_INSIGHTS', true),
    ],

    /*
    |--------------------------------------------------------------------------
    | Allowed ticket categories
    |--------------------------------------------------------------------------
    | Used both to constrain the AI classifier's structured output and to
    | validate/reject anything the provider returns outside this set.
    */
    'categories' => [
        'technical_support',
        'billing',
        'account_issues',
        'service_problems',
        'general_inquiry',
        'other',
    ],

    'priorities' => ['low', 'medium', 'high', 'urgent'],

    'sentiments' => ['positive', 'neutral', 'negative'],

    /*
    |--------------------------------------------------------------------------
    | Resolution memory similarity
    |--------------------------------------------------------------------------
    */
    'resolution_memory' => [
        'top_k' => 5,
        'minimum_similarity' => 0.75,
        // How many candidate rows (most recent) to pull per organization
        // before ranking by cosine similarity in PHP. Keeps the "no vector
        // DB" strategy practical at moderate per-tenant ticket volumes.
        'candidate_pool_size' => 500,
    ],
];
