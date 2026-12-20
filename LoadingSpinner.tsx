import { Loader2 } from 'lucide-react';

export function LoadingSpinner({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-bizora-ice">
      <Loader2 className="h-7 w-7 animate-spin mb-3" />
      <p className="text-sm">{label}</p>
    </div>
  );
}
