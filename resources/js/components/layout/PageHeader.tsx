import { Link } from '@inertiajs/react';
import { cn } from '@/lib/utils';

type Props = {
    title: string;
    description?: string;
    backHref?: string;
    backLabel?: string;
    titleClassName?: string;
};

export function PageHeader({ title, description, backHref, backLabel, titleClassName }: Props) {
    return (
        <div>
            {backHref ? (
                <Link href={backHref} className="text-sm text-muted-foreground underline-offset-4 hover:underline">
                    {backLabel}
                </Link>
            ) : null}
            <h1
                className={cn(
                    'text-2xl font-semibold tracking-tight text-foreground',
                    backHref && 'mt-1',
                    titleClassName,
                )}
            >
                {title}
            </h1>
            {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
        </div>
    );
}
