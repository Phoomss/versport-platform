export const adminSections = {
  theme: ['UX-EA-02', 'อัตลักษณ์และธีม'],
  news: ['UX-EA-03', 'ข่าวสาร'],
  sports: ['UX-EA-04', 'ชนิดกีฬา'],
  divisions: ['UX-EA-05', 'รุ่นการแข่งขัน'],
  teams: ['UX-EA-06', 'ทีมและรายการสมัคร'],
  venues: ['UX-EA-07', 'สนามแข่งขัน'],
  schedule: ['UX-EA-08', 'ตารางแข่งขัน'],
  bracket: ['UX-EA-09', 'สายแข่งขัน'],
  results: ['UX-EA-10', 'ตรวจรับรองผล'],
  placements: ['UX-EA-11', 'อันดับและเหรียญ'],
  members: ['UX-EA-12', 'สมาชิกและสิทธิ์'],
} as const;

export const extendedAdminSections = {
  'auto-schedule': ['UX-EA-13', 'จัดตารางอัตโนมัติและคะแนน'],
  athletes: ['UX-EA-14', 'นักกีฬาและ E-ID'],
  checkin: ['UX-EA-15', 'เช็กชื่อข้างสนาม'],
  disputes: ['UX-EA-16', 'คำประท้วงผลการแข่งขัน'],
  certificates: ['UX-EA-17', 'เกียรติบัตร E-Certificate'],
  exports: ['UX-EA-18', 'ส่งออกรายงานทางการ'],
  media: ['UX-EA-19', 'คลังสื่อและภาพกิจกรรม'],
  'audit-logs': ['UX-EA-20', 'บันทึกเหตุการณ์งานกีฬา'],
} as const;

const publicSections = {
  news: ['UX-PUB-03', 'ข่าวสาร'],
  schedule: ['UX-PUB-04', 'ตารางการแข่งขัน'],
  matches: ['UX-PUB-05', 'รายละเอียดการแข่งขัน'],
  sports: ['UX-PUB-06', 'กีฬา'],
  teams: ['UX-PUB-07', 'ทีม'],
  venues: ['UX-PUB-08', 'สนามแข่งขัน'],
  results: ['UX-PUB-09', 'ผลการแข่งขัน'],
  bracket: ['UX-PUB-10', 'สายการแข่งขัน'],
  medals: ['UX-PUB-11', 'ตารางเหรียญรางวัล'],
  about: ['UX-PUB-12', 'เกี่ยวกับผู้พัฒนา'],
} as const;

const authSections = {
  login: ['UX-AUT-01', 'เข้าสู่ระบบ'],
  activate: ['UX-AUT-02', 'เปิดใช้งานบัญชี'],
  'forgot-password': ['UX-AUT-02', 'ลืมรหัสผ่าน'],
  'reset-password': ['UX-AUT-02', 'ตั้งรหัสผ่านใหม่'],
  account: ['UX-AUT-03', 'บัญชีและความปลอดภัย'],
  workspace: ['UX-AUT-03', 'ศูนย์รวมพื้นที่ทำงาน'],
} as const;

const shared = {
  directory: ['UX-PUB-01', 'ค้นหางานกีฬา'],
  home: ['UX-PUB-02', 'หน้าแรก'],
  overview: ['UX-EA-01', 'ภาพรวม'],
  assigned: ['UX-SK-01', 'แมตช์ที่ได้รับมอบหมาย'],
  score: ['UX-SK-02', 'บันทึกคะแนน'],
  team: ['UX-TM-01', 'พื้นที่ผู้จัดการทีม'],
  events: ['UX-SA-01', 'จัดการงานกีฬา'],
  accounts: ['UX-SA-02', 'จัดการบัญชีกลาง'],
  reports: ['UX-SA-03', 'รายงานแพลตฟอร์ม'],
  platformAuditLogs: ['UX-SA-04', 'บันทึกเหตุการณ์ระบบ'],
} as const;

export type Audience =
  'public' | 'auth' | 'manage' | 'scorekeeper' | 'team-manager' | 'super-admin';
type ScreenIdentity = readonly [`UX-${string}`, string];

export interface ScreenRoute {
  id: string;
  title: string;
  audience: Audience;
  section: string;
  slug?: string;
  resourceId?: string;
  parentId?: string;
  mode?: 'new' | 'edit';
}

function hasKey<T extends object>(map: T, key: string): key is Extract<keyof T, string> {
  return Object.prototype.hasOwnProperty.call(map, key);
}

export const eventPath = (slug: string, tail = '') => `/e/${encodeURIComponent(slug)}${tail}`;
export const personalPaths = { workspace: '/me/workspaces', account: '/me/account' } as const;

export function resolveScreen(parts: readonly string[]): ScreenRoute | undefined {
  const [base = '', slug = '', section = '', id, action, extra] = parts;
  function make(
    identity: ScreenIdentity,
    audience: Audience,
    options: Partial<ScreenRoute> = {},
  ): ScreenRoute {
    return { id: identity[0], title: identity[1], audience, section: base, ...options };
  }
  if (!parts.length) return make(shared.directory, 'public');
  if (base === 'me' && parts.length === 2) {
    if (slug === 'workspaces')
      return make(authSections.workspace, 'auth', { section: 'workspace' });
    if (slug === 'account') return make(authSections.account, 'auth', { section: 'account' });
  }
  if (
    parts.length === 1 &&
    base !== 'workspace' &&
    base !== 'account' &&
    hasKey(authSections, base)
  )
    return make(authSections[base], 'auth');
  if (base === 'super-admin') {
    if (slug === 'accounts' && !section)
      return make(shared.accounts, 'super-admin', { section: slug });
    if (slug === 'reports' && !section)
      return make(shared.reports, 'super-admin', { section: slug });
    if (slug === 'audit-logs' && !section)
      return make(shared.platformAuditLogs, 'super-admin', { section: slug });
    if (slug === 'events' && !id) {
      return make(shared.events, 'super-admin', {
        section: slug,
        resourceId: section === 'new' ? undefined : section || undefined,
        mode: section === 'new' ? 'new' : undefined,
      });
    }
    return;
  }
  if (base !== 'e' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return;
  if (section === 'manage') {
    if (!id) return make(shared.overview, 'manage', { slug, section: 'overview' });
    if (id === 'sports' && action && extra === 'divisions' && parts.length === 6) {
      return make(adminSections.divisions, 'manage', {
        slug,
        section: 'divisions',
        parentId: action,
      });
    }
    if (hasKey(extendedAdminSections, id) && !action && !extra) {
      return make(extendedAdminSections[id], 'manage', { slug, section: id });
    }
    if (
      !hasKey(adminSections, id) ||
      (extra && (id !== 'news' || extra !== 'edit' || !action || action === 'new')) ||
      parts.length > 6
    )
      return;
    if (action === 'new' && id !== 'news') return;
    if (action && !(id === 'news' || id === 'bracket' || id === 'results')) return;
    return make(adminSections[id], 'manage', {
      slug,
      section: id,
      resourceId: action === 'new' ? undefined : action,
      mode: action === 'new' ? 'new' : extra === 'edit' ? 'edit' : undefined,
    });
  }
  if (section === 'scorekeeper') {
    if (!id) return make(shared.assigned, 'scorekeeper', { slug, section: 'assigned' });
    if (id === 'matches' && action && !extra)
      return make(shared.score, 'scorekeeper', { slug, section: 'score', resourceId: action });
    return;
  }
  if (section === 'team-manager' && !id)
    return make(shared.team, 'team-manager', { slug, section: 'team' });
  if (!section) return make(shared.home, 'public', { slug, section: 'home' });
  if (section === 'more' && !id)
    return { id: 'UX-PUB-NAV', title: 'เพิ่มเติม', audience: 'public', section, slug };
  if (!hasKey(publicSections, section) || action) return;
  if (section === 'matches') {
    if (!id) return;
  } else if (id && !['news', 'sports', 'teams', 'venues', 'bracket'].includes(section)) return;
  return make(publicSections[section], 'public', { slug, section, resourceId: id });
}

export const publicMore = (
  ['bracket', 'medals', 'news', 'sports', 'teams', 'venues', 'about'] as const
).map((key) => [key, publicSections[key][1]] as const);

export function routeRootInfo(route: ScreenRoute): {
  rootName: string;
  rootPath: string;
  pageTitle: string;
} {
  switch (route.audience) {
    case 'super-admin':
      return {
        rootName: 'ศูนย์ควบคุมแพลตฟอร์ม',
        rootPath: '/super-admin/events',
        pageTitle: `${route.title} · ศูนย์ควบคุมแพลตฟอร์ม · Versport`,
      };
    case 'manage':
      return {
        rootName: 'ศูนย์จัดการงานกีฬา',
        rootPath: route.slug ? eventPath(route.slug, '/manage') : '/me/workspaces',
        pageTitle: `${route.title} · ศูนย์จัดการงานกีฬา · Versport`,
      };
    case 'team-manager':
      return {
        rootName: 'พื้นที่ผู้จัดการทีม',
        rootPath: route.slug ? eventPath(route.slug, '/team-manager') : '/me/workspaces',
        pageTitle: `${route.title} · Versport`,
      };
    case 'scorekeeper':
      return {
        rootName: 'พื้นที่ผู้บันทึกคะแนน',
        rootPath: route.slug ? eventPath(route.slug, '/scorekeeper') : '/me/workspaces',
        pageTitle: `${route.title} · ผู้บันทึกคะแนน · Versport`,
      };
    case 'auth':
      if (route.section === 'workspace' || route.section === 'account') {
        return {
          rootName: 'ศูนย์รวมพื้นที่ทำงาน',
          rootPath: personalPaths.workspace,
          pageTitle: `${route.title} · Versport`,
        };
      }
      return {
        rootName: 'ยืนยันตัวตน',
        rootPath: '/login',
        pageTitle: `${route.title} · Versport`,
      };
    default:
      return {
        rootName: 'หน้าสาธารณะงานกีฬา',
        rootPath: route.slug ? eventPath(route.slug) : '/',
        pageTitle: `${route.title} · Versport`,
      };
  }
}
