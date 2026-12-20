import { Bar, BarChart, CartesianGrid, Cell, LabelList, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/shared/EmptyState';
import { CATEGORY_LABELS, PRIORITY_LABELS } from '@/utils/labels';
import { BarChart3 } from 'lucide-react';
const PRIORITY_COLORS = {
    low: '#ffc2b5',
    medium: '#f45135',
    high: '#fb725b',
    urgent: '#e7472e',
};
const BRAND_PALETTE = ['#252b34', '#fb725b', '#e7472e', '#f45135', '#f45135', '#ff9b86'];
export function PriorityDistributionChart({ data }) {
    const chartData = ['urgent', 'high', 'medium', 'low'].map((priority) => ({
        name: PRIORITY_LABELS[priority],
        value: Number(data?.[priority] ?? 0),
        color: PRIORITY_COLORS[priority],
    }));
    const total = chartData.reduce((sum, d) => sum + d.value, 0);
    const labeledData = chartData.map((item) => ({
        ...item,
        percentage: total ? Math.round((item.value / total) * 100) : 0,
    }));
    return (<Card>
      <CardHeader>
        <CardTitle>Répartition par priorité</CardTitle>
      </CardHeader>
      <CardContent>
        {total === 0 ? (<EmptyState icon={BarChart3} title="Pas encore de données"/>) : (<div className="flex min-h-[260px] flex-col items-center justify-center gap-5 sm:flex-row sm:gap-8">
          <div className="h-[220px] w-full max-w-[260px] shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={labeledData.filter((item) => item.value > 0)} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={58} outerRadius={91} paddingAngle={2} stroke="#fff" strokeWidth={3}>
                  {labeledData.filter((item) => item.value > 0).map((entry) => (<Cell key={entry.name} fill={entry.color}/>))}
                </Pie>
                <Tooltip formatter={(value, _name, item) => [`${value} (${item.payload.percentage}%)`, 'Réclamations']} contentStyle={{ border: '1px solid #edf0f2', borderRadius: 12, background: '#ffffff', color: '#252b34', boxShadow: '0 8px 24px rgba(34,53,86,.12)' }}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="grid w-full max-w-[300px] gap-2.5">
            {labeledData.map((item) => (<li key={item.name} className="flex items-center justify-between gap-3 rounded-lg border border-[#edf0f2] bg-white/80 px-3 py-2 text-sm">
              <span className="flex min-w-0 items-center gap-2 text-[#526784]"><span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: item.color }}/><span className="truncate">{item.name}</span></span>
              <span className="shrink-0 font-medium text-[#252b34]">{item.value} <span className="text-[#77869b]">({item.percentage}%)</span></span>
            </li>))}
          </ul>
        </div>)}
      </CardContent>
    </Card>);
}
export function CategoryBreakdownChart({ data }) {
    const chartData = Object.entries(data)
        .filter(([key]) => key !== 'null' && key !== '')
        .map(([category, count]) => ({
        name: CATEGORY_LABELS[category] ?? category,
        value: count,
    }));
    return (<Card>
      <CardHeader>
        <CardTitle>Réclamations par catégorie</CardTitle>
      </CardHeader>
      <CardContent>
        {chartData.length === 0 ? (<EmptyState icon={BarChart3} title="Pas encore de données"/>) : (<ResponsiveContainer width="100%" height={260}>
            <BarChart data={chartData} layout="vertical" margin={{ left: 24 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e1e7f0"/>
              <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: '#526784' }} axisLine={{ stroke: '#edf0f2' }} tickLine={false}/>
              <YAxis type="category" dataKey="name" width={140} tick={{ fontSize: 12, fill: '#e7472e' }} axisLine={false} tickLine={false}/>
              <Tooltip contentStyle={{ border: '1px solid #dce3ed', borderRadius: 12, background: '#fff', color: '#252b34', boxShadow: '0 8px 24px rgba(34,53,86,.12)' }}/>
              <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                {chartData.map((_, i) => (<Cell key={i} fill={BRAND_PALETTE[i % BRAND_PALETTE.length]}/>))}
                <LabelList dataKey="value" position="right" fill="#526784" fontSize={12}/>
              </Bar>
            </BarChart>
          </ResponsiveContainer>)}
      </CardContent>
    </Card>);
}
export function AgentWorkloadChart({ data, }) {
    return (<Card>
      <CardHeader>
        <CardTitle>Charge de travail des agents</CardTitle>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (<EmptyState icon={BarChart3} title="Aucun agent"/>) : (<ResponsiveContainer width="100%" height={280}>
            <BarChart data={data} margin={{ left: -16 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e1e7f0"/>
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#526784' }} axisLine={{ stroke: '#edf0f2' }} tickLine={false}/>
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#526784' }} axisLine={false} tickLine={false}/>
              <Tooltip contentStyle={{ border: '1px solid #dce3ed', borderRadius: 12, background: '#fff', color: '#252b34', boxShadow: '0 8px 24px rgba(34,53,86,.12)' }}/>
              <Bar dataKey="active_tickets_count" name="Réclamations actives" fill="#252b34" radius={[4, 4, 0, 0]}/>
              <Bar dataKey="resolved_tickets_count" name="Réclamations résolues" fill="#fb725b" radius={[4, 4, 0, 0]}/>
            </BarChart>
          </ResponsiveContainer>)}
      </CardContent>
    </Card>);
}
