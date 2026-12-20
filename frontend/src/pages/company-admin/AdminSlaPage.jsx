import { useEffect, useState } from 'react';
import { Timer } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { LoadingBlock } from '@/components/shared/LoadingBlock';
import { ErrorState } from '@/components/shared/ErrorState';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { PriorityBadge } from '@/components/shared/PriorityBadge';
import { useSlaConfigurations, useUpsertSla } from '@/hooks/useSla';
import { useToast } from '@/context/ToastContext';
import { TICKET_PRIORITIES } from '@/constants/tickets'
const DEFAULTS = {
    urgent: { response_minutes: 30, resolution_minutes: 240 },
    high: { response_minutes: 60, resolution_minutes: 480 },
    medium: { response_minutes: 240, resolution_minutes: 1440 },
    low: { response_minutes: 480, resolution_minutes: 4320 },
};
export default function AdminSlaPage() {
    const { data: slaConfigs, isLoading, isError, refetch } = useSlaConfigurations();
    const upsertSla = useUpsertSla();
    const { toast } = useToast();
    const [form, setForm] = useState({
        urgent: { ...DEFAULTS.urgent, auto_escalate: true },
        high: { ...DEFAULTS.high, auto_escalate: true },
        medium: { ...DEFAULTS.medium, auto_escalate: true },
        low: { ...DEFAULTS.low, auto_escalate: true },
    });
    useEffect(() => {
        if (slaConfigs) {
            setForm((prev) => {
                const next = { ...prev };
                slaConfigs.forEach((c) => {
                    next[c.priority] = {
                        response_minutes: c.response_minutes,
                        resolution_minutes: c.resolution_minutes,
                        auto_escalate: c.auto_escalate,
                    };
                });
                return next;
            });
        }
    }, [slaConfigs]);
    const handleSave = async (priority) => {
        try {
            await upsertSla.mutateAsync({ priority, ...form[priority] });
            toast({ title: `SLA "${priority}" enregistré`, variant: 'success' });
        }
        catch (err) {
            toast({ title: 'Échec de l\'enregistrement', description: err.message, variant: 'error' });
        }
    };
    if (isLoading)
        return <LoadingBlock rows={4}/>;
    if (isError)
        return <ErrorState onRetry={() => refetch()}/>;
    return (<div className="space-y-6">
      <PageHeader title="Configuration SLA" description="Définissez les délais de réponse et de résolution attendus par priorité"/>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {TICKET_PRIORITIES.map((priority) => (<Card key={priority}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Timer className="h-4 w-4 text-muted-foreground"/>
                <PriorityBadge priority={priority}/>
              </CardTitle>
              <CardDescription>Délais applicables aux réclamations de cette priorité</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Réponse (minutes)</Label>
                  <Input type="number" min={1} value={form[priority].response_minutes} onChange={(e) => setForm((prev) => ({
                ...prev,
                [priority]: { ...prev[priority], response_minutes: Number(e.target.value) },
            }))}/>
                </div>
                <div className="space-y-1.5">
                  <Label>Résolution (minutes)</Label>
                  <Input type="number" min={1} value={form[priority].resolution_minutes} onChange={(e) => setForm((prev) => ({
                ...prev,
                [priority]: { ...prev[priority], resolution_minutes: Number(e.target.value) },
            }))}/>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Switch checked={form[priority].auto_escalate} onCheckedChange={(checked) => setForm((prev) => ({ ...prev, [priority]: { ...prev[priority], auto_escalate: checked } }))}/>
                <Label>Escalade automatique en cas de dépassement</Label>
              </div>
              <Button size="sm" onClick={() => handleSave(priority)} loading={upsertSla.isPending}>
                Enregistrer
              </Button>
            </CardContent>
          </Card>))}
      </div>
    </div>);
}
