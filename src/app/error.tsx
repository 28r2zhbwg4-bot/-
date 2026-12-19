// @polsia:user-owned — route error boundary (Client Component). Restyle or delete.

'use client';

import { Button } from '@/components/ui/button';

export default function RouteError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="container mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center gap-4 px-6 py-16 text-center">
      <h1 className="font-display text-3xl font-semibold tracking-tight">문제가 발생했습니다</h1>
      <p className="text-muted-foreground">일시적인 오류가 발생했습니다. 다시 시도해 주세요.</p>
      <Button onClick={() => reset()}>다시 시도</Button>
    </main>
  );
}
