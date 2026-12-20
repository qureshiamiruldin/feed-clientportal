import { useState } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router-dom';
import { Toaster } from 'sonner';
import { createQueryClient } from '@/core/api/queryClient';
import { DependenciesProvider } from '@/core/di/DependenciesProvider';
import { createRouter } from '@/core/router/routes';
import { ThemeProvider, useResolvedDark } from '@/core/theme/ThemeProvider';
import { TooltipProvider } from '@/core/ui/tooltip';

function ThemedToaster() {
  return <Toaster theme={useResolvedDark() ? 'dark' : 'light'} position="bottom-right" richColors closeButton />;
}

export default function App() {
  const [queryClient] = useState(createQueryClient);
  const [router] = useState(createRouter);
  return (
    <DependenciesProvider>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <TooltipProvider delayDuration={200}>
            <RouterProvider router={router} />
            <ThemedToaster />
          </TooltipProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </DependenciesProvider>
  );
}
