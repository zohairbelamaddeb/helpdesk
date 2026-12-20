<?php

use App\Http\Controllers\Api\V1\AIController;
use App\Http\Controllers\Api\V1\AnalyticsController;
use App\Http\Controllers\Api\V1\AttachmentController;
use App\Http\Controllers\Api\V1\Auth\AuthController;
use App\Http\Controllers\Api\V1\Auth\EmailVerificationController;
use App\Http\Controllers\Api\V1\Auth\PasswordResetController;
use App\Http\Controllers\Api\V1\DepartmentController;
use App\Http\Controllers\Api\V1\FeedbackController;
use App\Http\Controllers\Api\V1\InvitationController;
use App\Http\Controllers\Api\V1\KnowledgeBaseArticleController;
use App\Http\Controllers\Api\V1\NotificationController;
use App\Http\Controllers\Api\V1\OrganizationController;
use App\Http\Controllers\Api\V1\PublicPortalController;
use App\Http\Controllers\Api\V1\SlaConfigurationController;
use App\Http\Controllers\Api\V1\SubscriptionController;
use App\Http\Controllers\Api\V1\SuperAdminController;
use App\Http\Controllers\Api\V1\TicketController;
use App\Http\Controllers\Api\V1\TicketMessageController;
use App\Http\Controllers\Api\V1\UserController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes (v1)
|--------------------------------------------------------------------------
| Every authenticated route runs through:
|   - auth:sanctum        -> who you are
|   - org.active          -> your organization hasn't been suspended
|   - role:...            -> what you're allowed to do (per section 5)
| Tenant isolation itself is enforced at the model layer (global scope),
| never only here -- see app/Models/Concerns/BelongsToOrganization.php.
*/

Route::prefix('v1')->group(function () {

    // Public tenant-specific support portal brand (name/logo only).
    Route::get('portal/{slug}', [PublicPortalController::class, 'show'])->middleware('throttle:60,1');

    // ---------------------------------------------------------------
    // Auth (public)
    // ---------------------------------------------------------------
    Route::prefix('auth')->group(function () {
        Route::post('register-organization', [AuthController::class, 'registerOrganization']);
        Route::post('register-client', [AuthController::class, 'registerClient']);
        Route::post('login', [AuthController::class, 'login']);
        Route::post('forgot-password', [PasswordResetController::class, 'sendResetLink']);
        Route::post('reset-password', [PasswordResetController::class, 'reset']);
        Route::get('email/verify/{id}/{hash}', [EmailVerificationController::class, 'verify'])
            ->middleware('signed')->name('verification.verify');

        Route::middleware('auth:sanctum')->group(function () {
            Route::post('logout', [AuthController::class, 'logout']);
            Route::get('me', [AuthController::class, 'me']);
            Route::post('email/verification-notification', [EmailVerificationController::class, 'resend']);
        });
    });

    Route::post('invitations/{token}/accept', [InvitationController::class, 'accept']);

    // ---------------------------------------------------------------
    // Authenticated + active-organization routes
    // ---------------------------------------------------------------
    Route::middleware(['auth:sanctum', 'org.active'])->group(function () {

        Route::put('profile', [UserController::class, 'updateProfile']);

        // --- Super Admin only -------------------------------------
        Route::prefix('super-admin')->middleware('role:super_admin')->group(function () {
            Route::get('organizations', [SuperAdminController::class, 'listOrganizations']);
            Route::post('organizations', [SuperAdminController::class, 'createOrganization']);
            Route::patch('organizations/{organization}/status', [SuperAdminController::class, 'updateStatus']);
            Route::get('users', [SuperAdminController::class, 'listUsers']);
            Route::get('stats', [SuperAdminController::class, 'platformStats']);
            Route::get('plans', [SubscriptionController::class, 'listPlans']);
            Route::post('plans', [SubscriptionController::class, 'createPlan']);
            Route::patch('plans/{plan}', [SubscriptionController::class, 'updatePlan']);
            Route::post('subscriptions', [SubscriptionController::class, 'assignPlanToOrganization']);
        });

        // --- Users / Agents (Company Admin: own org; Super Admin: platform-wide
        //     via the organization_id filter -- see UserPolicy::viewAny) --------
        Route::get('users', [UserController::class, 'index'])->middleware('role:company_admin,super_admin');
        Route::get('users/{user}', [UserController::class, 'show']);
        Route::put('users/{user}', [UserController::class, 'update']);
        Route::delete('users/{user}', [UserController::class, 'destroy'])->middleware('role:company_admin');

        // -----------------------------------------------------------------
        // Tenant-business routes: Client / Support Agent / Company Admin
        // ONLY. Super Admin is deliberately excluded from this entire
        // group, for two reasons:
        //   1. These endpoints resolve "my organization" from
        //      $user->organization_id, which is null for a Super Admin --
        //      without this exclusion, GET /organizations/current would
        //      throw rather than fail cleanly.
        //   2. BelongsToOrganization's tenant scope intentionally does NOT
        //      apply to Super Admin (see TenantScope::apply), so an
        //      unscoped listing endpoint (e.g. GET /tickets, /departments,
        //      /knowledge-base, /sla) would otherwise return every
        //      organization's rows mixed together with no way to filter
        //      by tenant -- a data leak, not a feature.
        // Super Admin's platform-wide visibility is served exclusively by
        // the dedicated /super-admin/* endpoints above, which explicitly
        // opt into cross-tenant queries and expose an organization_id
        // filter where that makes sense.
        // -----------------------------------------------------------------
        Route::middleware('role:client,support_agent,company_admin')->group(function () {

            // --- Organization (current tenant) ---------------------------
            Route::prefix('organizations')->group(function () {
                Route::get('current', [OrganizationController::class, 'show']);
                Route::put('current', [OrganizationController::class, 'update'])->middleware('role:company_admin');
                Route::post('current/logo', [OrganizationController::class, 'uploadLogo'])->middleware('role:company_admin');
            });

            // --- Invitations (Company Admin) ------------------------------
            Route::prefix('invitations')->middleware('role:company_admin')->group(function () {
                Route::get('/', [InvitationController::class, 'index']);
                Route::post('/', [InvitationController::class, 'store']);
                Route::delete('{invitation}', [InvitationController::class, 'destroy']);
            });

            // --- Departments -----------------------------------------------
            Route::get('departments', [DepartmentController::class, 'index']);
            Route::middleware('role:company_admin')->group(function () {
                Route::post('departments', [DepartmentController::class, 'store']);
                Route::put('departments/{department}', [DepartmentController::class, 'update']);
                Route::delete('departments/{department}', [DepartmentController::class, 'destroy']);
                Route::post('departments/{department}/agents', [DepartmentController::class, 'assignAgents']);
            });

            // --- Tickets --------------------------------------------------
            // NOTE: role-based ticket VISIBILITY (which tickets a Support
            // Agent sees/opens) is enforced by TicketController::index's
            // query filter + TicketPolicy -- not by middleware here, since
            // it depends on assignment/department, not just role.
            Route::get('tickets', [TicketController::class, 'index']);
            Route::post('tickets', [TicketController::class, 'store'])->middleware('role:client');
            Route::get('tickets/{ticket}', [TicketController::class, 'show']);
            Route::put('tickets/{ticket}', [TicketController::class, 'update']);
            Route::delete('tickets/{ticket}', [TicketController::class, 'destroy'])->middleware('role:company_admin');
            Route::post('tickets/{ticket}/assign', [TicketController::class, 'assign'])->middleware('role:company_admin');
            Route::post('tickets/{ticket}/claim', [TicketController::class, 'claim'])->middleware('role:support_agent');
            Route::get('tickets/{ticket}/history', [TicketController::class, 'history']);
            Route::post('tickets/{ticket}/feedback', [FeedbackController::class, 'store'])->middleware('role:client');

            // --- Ticket messages / conversation ----------------------------
            Route::get('tickets/{ticket}/messages', [TicketMessageController::class, 'index']);
            Route::post('tickets/{ticket}/messages', [TicketMessageController::class, 'store']);

            // --- Attachments ------------------------------------------------
            Route::get('attachments/{attachment}/download', [AttachmentController::class, 'download'])->name('attachments.download');

            // --- Notifications ------------------------------------------------
            Route::prefix('notifications')->group(function () {
                Route::get('/', [NotificationController::class, 'index']);
                Route::get('unread-count', [NotificationController::class, 'unreadCount']);
                Route::post('{id}/read', [NotificationController::class, 'markAsRead']);
                Route::post('read-all', [NotificationController::class, 'markAllAsRead']);
            });

            // --- SLA (Company Admin configures, staff/client can view) -----------
            Route::get('sla', [SlaConfigurationController::class, 'index']);
            Route::post('sla', [SlaConfigurationController::class, 'upsert'])->middleware('role:company_admin');

            // --- Analytics (Company Admin) ------------------------------------
            Route::middleware('role:company_admin')->prefix('analytics')->group(function () {
                Route::get('dashboard', [AnalyticsController::class, 'dashboard']);
                Route::get('export', [AnalyticsController::class, 'exportCsv']);
            });

            // --- Feedback stats (Company Admin) --------------------------------
            Route::get('feedback/stats', [FeedbackController::class, 'stats'])->middleware('role:company_admin');

            // --- Knowledge base -------------------------------------------------
            Route::get('knowledge-base', [KnowledgeBaseArticleController::class, 'index']);
            Route::get('knowledge-base/{article}', [KnowledgeBaseArticleController::class, 'show'])->name('v1.knowledge-base.show');
            Route::middleware('role:company_admin')->group(function () {
                Route::post('knowledge-base', [KnowledgeBaseArticleController::class, 'store']);
                Route::put('knowledge-base/{article}', [KnowledgeBaseArticleController::class, 'update']);
                Route::delete('knowledge-base/{article}', [KnowledgeBaseArticleController::class, 'destroy']);
            });

            // --- Subscription (Company Admin view) -------------------------------
            Route::get('subscriptions/current', [SubscriptionController::class, 'currentPlan'])->middleware('role:company_admin');

            // --- AI endpoints (section 20) -----------------------------------------
            Route::prefix('ai')->group(function () {
                Route::post('tickets/{ticket}/classify', [AIController::class, 'classifyTicket'])->middleware('role:support_agent,company_admin');
                Route::post('tickets/{ticket}/classify/correct', [AIController::class, 'correctClassification'])->middleware('role:support_agent,company_admin');
                Route::post('tickets/{ticket}/suggest-priority', [AIController::class, 'suggestPriority'])->middleware('role:support_agent,company_admin');
                Route::post('messages/{message}/analyze-sentiment', [AIController::class, 'analyzeSentiment'])->middleware('role:support_agent,company_admin');
                Route::post('tickets/{ticket}/suggest-reply', [AIController::class, 'suggestReply'])->middleware('role:support_agent,company_admin');
                Route::post('tickets/{ticket}/summarize', [AIController::class, 'summarizeTicket'])->middleware('role:support_agent,company_admin');
                // Knowledge-base search: Client, Support Agent, and Company
                // Admin may all use it (clients searching for self-service
                // answers; staff searching while triaging a ticket). Super
                // Admin is excluded by the parent group; the controller
                // additionally guards against a null organization context.
                Route::post('search-knowledge-base', [AIController::class, 'searchKnowledgeBase']);
                Route::get('tickets/{ticket}/similar-resolutions', [AIController::class, 'similarResolutions'])->middleware('role:support_agent,company_admin');
                Route::get('ticket-insights', [AIController::class, 'ticketInsights'])->middleware('role:company_admin');
                Route::get('usage', [AIController::class, 'usage'])->middleware('role:company_admin');
            });
        });
    });
});
