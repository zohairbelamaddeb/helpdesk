<?php

namespace App\Providers;

use App\Models\Department;
use App\Models\KnowledgeBaseArticle;
use App\Models\Organization;
use App\Models\Ticket;
use App\Models\User;
use App\Policies\DepartmentPolicy;
use App\Policies\KnowledgeBaseArticlePolicy;
use App\Policies\OrganizationPolicy;
use App\Policies\TicketPolicy;
use App\Policies\UserPolicy;
use Illuminate\Auth\Events\Registered;
use Illuminate\Auth\Listeners\SendEmailVerificationNotification;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        Event::listen(Registered::class, SendEmailVerificationNotification::class);
        RateLimiter::for('api', fn (Request $request) => Limit::perMinute(60)
            ->by($request->user()?->getAuthIdentifier() ?? $request->ip()));

        Gate::policy(Ticket::class, TicketPolicy::class);
        Gate::policy(Organization::class, OrganizationPolicy::class);
        Gate::policy(User::class, UserPolicy::class);
        Gate::policy(Department::class, DepartmentPolicy::class);
        Gate::policy(KnowledgeBaseArticle::class, KnowledgeBaseArticlePolicy::class);

        if ($this->app->environment('production')) {
            URL::forceScheme('https');
        }
    }
}
