import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from 'lucide-react';
import { Toaster as Sonner, type ToasterProps } from 'sonner';

export function Toaster(props: ToasterProps) {
  return (
    <Sonner
      position="top-center"
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            'group toast bg-popover text-popover-foreground border border-border rounded-full px-4 py-2.5 text-xs font-medium shadow-lg',
          description: 'text-muted-foreground',
        },
      }}
      icons={{
        success: <CircleCheckIcon className="size-4 text-jade" />,
        info: <InfoIcon className="size-4 text-rain" />,
        warning: <TriangleAlertIcon className="size-4 text-blossom" />,
        error: <OctagonXIcon className="size-4 text-destructive" />,
        loading: <Loader2Icon className="size-4 animate-spin text-rain" />,
      }}
      {...props}
    />
  );
}
