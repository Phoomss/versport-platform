import type { Session, Workspace } from '../contracts';
import { eventPath, personalPaths, resolveScreen } from '../routes';

export function workspacePath(workspace: Workspace) {
  return workspace.audience === 'super-admin'
    ? '/super-admin/events'
    : eventPath(workspace.slug, `/${workspace.audience}`);
}

export function safeReturnPath(raw: string | null, session: Session) {
  const changePassword = `${personalPaths.account}?change=1`;
  if (session.mustChangePassword || raw === changePassword || raw === '/account?change=1')
    return changePassword;
  if (raw === '/workspace' || raw === personalPaths.workspace) return personalPaths.workspace;
  if (raw === '/account' || raw === personalPaths.account) return personalPaths.account;
  // Allow canonical app paths only, without URL authority, escapes, query or fragment.
  if (!raw || !/^\/[a-z\d-]+(?:\/[A-Za-z\d-]+)*$/.test(raw)) return personalPaths.workspace;
  const route = resolveScreen(raw.slice(1).split('/'));
  if (!route) return personalPaths.workspace;
  if (session.isSuperAdmin && (route.audience === 'super-admin' || route.audience === 'manage')) {
    return raw;
  }
  if (
    !session.workspaces.some(
      (item) => item.audience === route.audience && item.slug === (route.slug ?? ''),
    )
  )
    return personalPaths.workspace;
  return raw;
}
