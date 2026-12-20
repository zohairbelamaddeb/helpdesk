import * as React from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';
const badgeVariants = cva('inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors', {
    variants: {
        variant: {
            default: 'border-transparent bg-primary text-primary-foreground',
            secondary: 'border-transparent bg-secondary text-secondary-foreground',
            outline: 'border-border text-foreground',
            success: 'border-transparent bg-success-50 text-success-700',
            warning: 'border-transparent bg-warning-50 text-warning-600',
            danger: 'border-transparent bg-danger-50 text-danger-700',
            info: 'border-transparent bg-info-50 text-info-600',
            neutral: 'border-transparent bg-muted text-muted-foreground',
        },
    },
    defaultVariants: { variant: 'default' },
});
function Badge({ className, variant, ...props }) {
    return <span className={cn(badgeVariants({ variant }), className)} {...props}/>;
}
export { Badge, badgeVariants };
