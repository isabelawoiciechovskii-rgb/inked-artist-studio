import { createFileRoute } from '@tanstack/react-router';
async function handler({ request }: { request: Request }) {
  const { atender } = await import('@/backend/controller.server');
  return atender(request);
}
export const Route = createFileRoute('/api/public/$')({ server: { handlers: { GET: handler, POST: handler, PUT: handler, DELETE: handler } } });
