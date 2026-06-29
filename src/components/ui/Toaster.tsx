import { Toaster as SonnerToaster } from 'sonner';

export function Toaster() {
  return (
    <SonnerToaster
      position="top-right"
      toastOptions={{
        style: {
          fontFamily: 'Inter, system-ui, sans-serif',
        },
      }}
      richColors
      closeButton
    />
  );
}
