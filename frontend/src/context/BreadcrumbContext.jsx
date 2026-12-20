import { createContext, useContext, useEffect, useState } from 'react';
const BreadcrumbContext = createContext(null);
export function BreadcrumbProvider({ children }) {
    const [dynamicLabel, setDynamicLabel] = useState(null);
    return (<BreadcrumbContext.Provider value={{ dynamicLabel, setDynamicLabel }}>{children}</BreadcrumbContext.Provider>);
}
/**
 * Call from a detail page (e.g. ticket detail) to show something
 * meaningful in the breadcrumb trail instead of a raw numeric id --
 * e.g. useBreadcrumbLabel(ticket?.reference).
 */
export function useBreadcrumbLabel(label) {
    const ctx = useContext(BreadcrumbContext);
    if (!ctx)
        throw new Error('useBreadcrumbLabel must be used within a BreadcrumbProvider');
    useEffect(() => {
        ctx.setDynamicLabel(label ?? null);
        return () => ctx.setDynamicLabel(null);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [label]);
}
export function useBreadcrumbContext() {
    const ctx = useContext(BreadcrumbContext);
    if (!ctx)
        throw new Error('useBreadcrumbContext must be used within a BreadcrumbProvider');
    return ctx;
}
