import type { Session, Workspace } from '../contracts';
import { eventPath, resolveScreen } from '../routes';

export function workspacePath(workspace: Workspace) {
  return workspace.audience === 'super-admin'
    ? '/super-admin/events'
    : eventPath(workspace.slug, `/${workspace.audience}`);
}

export function safeReturnPath(raw: string | null, session: Session) {
  if (session.mustChangePassword) return '/account?change=1';
  // Allow canonical app paths only, without URL authority, escapes, query or fragment.
  if (!raw || !/^\/[a-z\d-]+(?:\/[A-Za-z\d-]+)*$/.test(raw)) return '/workspace';
  if (raw === '/account' || raw === '/workspace') return raw;
  const route = resolveScreen(raw.slice(1).split('/'));
  if (!route) return '/workspace';
  if (session.isSuperAdmin && (route.audience === 'super-admin' || route.audience === 'manage')) {
    return raw;
  }
  if (
    !session.workspaces.some(
      (item) => item.audience === route.audience && item.slug === (route.slug ?? ''),
    )
  )
    return '/workspace';
  return raw;
}
