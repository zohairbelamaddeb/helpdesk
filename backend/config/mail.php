<?php

return [
    'default' => env('MAIL_MAILER', 'log'),

    'mailers' => [
        'smtp' => [
            'transport' => 'smtp',
            'scheme' => env('MAIL_SCHEME'),
            'url' => env('MAIL_URL'),
            'host' => env('MAIL_HOST', '127.0.0.1'),
            'port' => env('MAIL_PORT', 2525),
            'username' => env('MAIL_USERNAME'),
            'password' => env('MAIL_PASSWORD'),
            'timeout' => null,
        ],
        'log' => ['transport' => 'log', 'channel' => env('MAIL_LOG_CHANNEL')],
        'array' => ['transport' => 'array'],
    ],

    'from' => [
        'address' => env('MAIL_FROM_ADDRESS', 'hello@helpdesk.test'),
        'name' => env('MAIL_FROM_NAME', 'HelpDesk'),
    ],

    // Custom key read by App\Notifications\* via config('mail.notifications_enabled')
    // to make email notifications optional/configurable per section 11.
    'notifications_enabled' => (bool) env('MAIL_NOTIFICATIONS_ENABLED', true),
];
