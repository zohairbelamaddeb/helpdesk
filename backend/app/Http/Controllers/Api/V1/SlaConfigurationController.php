<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\SlaConfiguration;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class SlaConfigurationController extends Controller
{
    public function index(Request $request)
    {
        return $this->success(SlaConfiguration::all());
    }

    public function upsert(Request $request)
    {
        if (! $request->user()->isCompanyAdmin()) {
            abort(403);
        }

        $validated = $request->validate([
            'priority' => ['required', Rule::in(config('ai.priorities'))],
            'response_minutes' => ['required', 'integer', 'min:1'],
            'resolution_minutes' => ['required', 'integer', 'min:1'],
            'auto_escalate' => ['sometimes', 'boolean'],
        ]);

        $sla = SlaConfiguration::updateOrCreate(
            ['organization_id' => $request->user()->organization_id, 'priority' => $validated['priority']],
            $validated
        );

        return $this->success($sla, 'SLA configuration saved.');
    }
}
