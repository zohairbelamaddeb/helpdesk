import * as React from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';
const alertVariants = cva('relative w-full rounded-lg border p-4 text-sm [&>svg]:absolute [&>svg]:left-4 [&>svg]:top-4 [&>svg+div]:pl-7', {
    variants: {
        variant: {
            default: 'border-border bg-card text-foreground',
            destructive: 'border-danger-500/30 bg-danger-50 text-danger-700',
            warning: 'border-warning-500/30 bg-warning-50 text-warning-600',
            info: 'border-info-500/30 bg-info-50 text-info-600',
            success: 'border-success-500/30 bg-success-50 text-success-700',
        },
    },
    defaultVariants: { variant: 'default' },
});
const Alert = React.forwardRef(({ className, variant, ...props }, ref) => (<div ref={ref} role="alert" className={cn(alertVariants({ variant }), className)} {...props}/>));
Alert.displayName = 'Alert';
const AlertTitle = React.forwardRef(({ className, ...props }, ref) => (<h5 ref={ref} className={cn('mb-1 font-medium leading-none tracking-tight', className)} {...props}/>));
AlertTitle.displayName = 'AlertTitle';
const AlertDescription = React.forwardRef(({ className, ...props }, ref) => (<div ref={ref} className={cn('text-sm [&_p]:leading-relaxed', className)} {...props}/>));
AlertDescription.displayName = 'AlertDescription';
export { Alert, AlertTitle, AlertDescription };
