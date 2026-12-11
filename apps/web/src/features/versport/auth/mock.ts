import type { Session, Workspace } from '../contracts';
import {
  AuthError,
  validPassword,
  validTotp,
  type AuthAdapter,
  type SessionGrant,
} from './contracts';
import { createSessionStore } from './session';

const demoPassword = 'versport-demo';
const personas = [
  'demo',
  'mfa',
  'limited',
  'event-admin',
  'team-manager',
  'platform-admin',
  'empty',
  'change',
  'short',
  'locked',
  'suspended',
  'rate',
] as const;
type Persona = (typeof personas)[number];

export function createMockAuth(workspaces: Workspace[]) {
  let user: Persona | undefined;
  let challenge: { token: string; until: number } | undefined;
  let refreshUntil = 0;
  const passwords = new Map<Persona, string>();
  const usedLinks = new Set<string>();
  const forcedChanges = new Set<Persona>(['change']);

  function discard() {
    user = undefined;
    challenge = undefined;
    refreshUntil = 0;
  }

  function grant(persona: Persona): SessionGrant {
    const restrictedAudience = {
      limited: 'scorekeeper',
      'event-admin': 'manage',
      'team-manager': 'team-manager',
    } as const;
    const audience = Object.prototype.hasOwnProperty.call(restrictedAudience, persona)
      ? restrictedAudience[persona as keyof typeof restrictedAudience]
      : undefined;
    const profile: Session = {
      name: 'ผู้ใช้ตัวอย่าง',
      username: persona,
      email: `${persona}@example.test`,
      workspaces:
        persona === 'empty'
          ? []
          : persona === 'platform-admin'
            ? workspaces.filter((workspace) => workspace.audience === 'super-admin')
            : audience
              ? workspaces.filter(
                  (workspace) => workspace.slug === 'npru-games' && workspace.audience === audience,
                )
              : structuredClone(workspaces),
      mustChangePassword: forcedChanges.has(persona),
    };
    return { profile, expiresAt: Date.now() + (persona === 'short' ? 15_000 : 15 * 60_000) };
  }

  function issue(persona: Persona) {
    user = persona;
    refreshUntil = Date.now() + (persona === 'short' ? 28_000 : 8 * 60 * 60_000);
    return grant(persona);
  }

  const adapter: AuthAdapter = {
    async login(identifier, password) {
      challenge = undefined;
      const name = identifier.trim().toLowerCase();
      const persona = personas.find((item) => name === item || name === `${item}@example.test`);
      if (!persona || (passwords.get(persona) ?? demoPassword) !== password)
        throw new AuthError('INVALID_CREDENTIALS');
      if (persona === 'rate') throw new AuthError('RATE_LIMITED', 60);
      if (persona === 'locked') throw new AuthError('LOCKED', 60);
      if (persona === 'suspended') throw new AuthError('SUSPENDED');
      if (persona === 'mfa') {
        challenge = { token: crypto.randomUUID(), until: Date.now() + 120_000 };
        return { kind: 'mfa', mfaToken: challenge.token };
      }
      return { kind: 'authenticated', grant: issue(persona) };
    },
    async verifyMfa(token, code) {
      if (!challenge || challenge.token !== token || challenge.until <= Date.now())
        throw new AuthError('SESSION_EXPIRED');
      if (!validTotp(code) || code !== '000000') throw new AuthError('INVALID_TOTP');
      challenge = undefined;
      return issue('mfa');
    },
    cancelMfa() {
      challenge = undefined;
    },
    async refresh() {
      if (!user || refreshUntil <= Date.now()) throw new AuthError('SESSION_EXPIRED');
      return grant(user);
    },
    async revoke() {
      discard();
    },
    discard,
    async forgotPassword() {},
    async redeem(action, token, newPassword) {
      const expected = action === 'activate' ? 'demo-activate-link' : 'demo-reset-link-01';
      if (token !== expected || usedLinks.has(token)) throw new AuthError('LINK_INVALID');
      if (!validPassword(newPassword)) throw new AuthError('PASSWORD_POLICY');
      usedLinks.add(token);
      passwords.set(action === 'activate' ? 'empty' : 'demo', newPassword);
      discard();
    },
    async changePassword(currentPassword, newPassword) {
      if (!user || refreshUntil <= Date.now()) throw new AuthError('SESSION_EXPIRED');
      if (currentPassword !== (passwords.get(user) ?? demoPassword))
        throw new AuthError('INVALID_CREDENTIALS');
      if (!validPassword(newPassword) || newPassword === currentPassword)
        throw new AuthError('PASSWORD_POLICY');
      passwords.set(user, newPassword);
      forcedChanges.delete(user);
      discard();
    },
  };
  return { adapter, session: createSessionStore(adapter) };
}
