export const memberRoles = {
  event_admin: 'ผู้ดูแลงาน',
  scorekeeper: 'ผู้บันทึกคะแนน',
  team_manager: 'ผู้จัดการทีม',
} as const;

export type MemberRole = keyof typeof memberRoles;
export type LookupIdentifier =
  { email: string; username?: never } | { username: string; email?: never };
export type MemberAccount = {
  id: string;
  username: string;
  email: string;
  fullName: string;
  isActive: boolean;
  isSuperAdmin: boolean;
};
export type LookupUser = Omit<MemberAccount, 'isSuperAdmin'> & {
  canLink: boolean;
  existingMembershipsInEvent: { membershipId: string; role: MemberRole; isActive: boolean }[];
};
type NewUser = Pick<MemberAccount, 'username' | 'email' | 'fullName'>;
export type CreateMember = { role: MemberRole; teamId?: string | null; sportIds?: string[] } & (
  { userId: string; createUser?: never } | { userId?: never; createUser: NewUser }
);
export type UpdateMember = { role?: MemberRole; teamId?: string | null; isActive?: boolean };
export type SportAssignment =
  { kind: 'assign' | 'replace'; sportIds: string[] } | { kind: 'revoke'; sportId: string };

export interface MembersAdapter {
  lookupMember(slug: string, identifier: LookupIdentifier): Promise<LookupUser | null>;
  createMember(
    slug: string,
    command: CreateMember,
  ): Promise<{ invitation: 'none' | 'simulated' | 'failed' }>;
  updateMember(slug: string, id: string, command: UpdateMember): Promise<void>;
  changeMemberSports(slug: string, id: string, command: SportAssignment): Promise<void>;
}
