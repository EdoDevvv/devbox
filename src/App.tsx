import { AppShell } from '@/components/layout/AppShell';
import { ToolPage } from '@/components/layout/ToolPage';
import { usePath } from '@/lib/router';
import { HomePage } from '@/pages/HomePage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { getTool } from '@/tools/registry';

export function App() {
  const path = usePath();
  const tool = path === '/' ? undefined : getTool(path.slice(1));

  return (
    <AppShell path={path}>
      {path === '/' ? <HomePage /> : tool ? <ToolPage tool={tool} /> : <NotFoundPage />}
    </AppShell>
  );
}
