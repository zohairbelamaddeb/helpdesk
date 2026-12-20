<?php

namespace App\Http\Controllers\Api\V1;

use OpenApi\Attributes as OA;

/**
 * Root OpenAPI document metadata. Run `php artisan l5-swagger:generate`
 * to build the spec, then browse it at /api/documentation.
 *
 * NOTE: only the root info block + security scheme are defined here.
 * For full per-endpoint documentation, add OA\Get/OA\Post attribute
 * blocks above each controller method as you flesh out the API further
 * (see darkaonline/l5-swagger docs for attribute syntax reference).
 */
#[OA\Info(
    version: '1.0.0',
    title: 'HelpDesk SaaS API',
    description: 'Multi-tenant customer support / helpdesk platform backend, with AI-powered ticket '.
        'classification, priority suggestion, sentiment analysis, reply suggestions, summarization, '.
        'knowledge-base semantic search, and resolution memory.'
)]
#[OA\Server(url: '/api/v1', description: 'API v1')]
#[OA\SecurityScheme(
    securityScheme: 'sanctum',
    type: 'apiKey',
    name: 'Authorization',
    in: 'header',
    description: 'Bearer token obtained from POST /api/v1/auth/login (format: "Bearer {token}")'
)]
class SwaggerInfo
{
    //
}
