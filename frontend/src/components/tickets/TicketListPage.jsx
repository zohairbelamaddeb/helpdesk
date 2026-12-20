import { useState } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { TicketFilters } from './TicketFilters';
import { TicketTable } from './TicketTable';
import { useTicketsList } from '@/hooks/useTickets';
export function TicketListPage({ title, description, basePath, defaultParams = {}, showClient = true, showAgent = true, showDepartmentFilter = false, actions, emptyTitle, emptyDescription, }) {
    const [params, setParams] = useState({ per_page: 15, ...defaultParams });
    const { data, isLoading, isError, refetch } = useTicketsList(params);
    return (<div className="space-y-5">
      <PageHeader title={title} description={description} actions={actions}/>
      <TicketFilters value={params} onChange={setParams} showDepartmentFilter={showDepartmentFilter}/>
      <TicketTable data={data} isLoading={isLoading} isError={isError} basePath={basePath} onPageChange={(page) => setParams((p) => ({ ...p, page }))} onRetry={() => refetch()} showClient={showClient} showAgent={showAgent} emptyTitle={emptyTitle} emptyDescription={emptyDescription}/>
    </div>);
}
