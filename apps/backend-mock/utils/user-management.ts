import type { UserInfo } from './mock-data';

import { MOCK_USERS } from './mock-data';
import {
  clearRoleBindingsForUsername,
  getRoleCodesForUsername,
  getRoleList,
  replaceRoleBindingUsername,
  setExclusiveRoleForUsername,
} from './role-management';

export interface HrUserCandidate {
  deptName: string;
  employeeCode: string;
  hrUserId: string;
  realName: string;
  username: string;
}

export interface CreateManagedUserInput {
  deptName: string;
  employeeCode: string;
  realName: string;
  roleCode: string;
  status?: 0 | 1;
  username: string;
}

export interface UpdateManagedUserInput extends Partial<CreateManagedUserInput> {
  status?: 0 | 1;
}

export interface ManagedUserRecord {
  createdAt: string;
  deptName: string;
  employeeCode: string;
  hrUserId: string;
  id: string;
  isSystem: boolean;
  realName: string;
  roleCode: string;
  roleName: string;
  source: 'hr' | 'manual' | 'seed';
  status: 0 | 1;
  updatedAt: string;
  username: string;
}

interface ManagedUserMeta {
  createdAt: string;
  deptName: string;
  employeeCode: string;
  hrUserId: string;
  id: string;
  isSystem: boolean;
  source: 'hr' | 'manual' | 'seed';
  status: 0 | 1;
  updatedAt: string;
  username: string;
}

const DEFAULT_HOME_PATH = '/workspace';
const DEFAULT_PASSWORD = '123456';
const DEFAULT_TIMESTAMP = '2026-03-16 09:00:00';

const USER_CREDENTIAL_SEEDS: UserInfo[] = MOCK_USERS.map((user) => ({
  ...user,
  roles: [...user.roles],
}));

const USER_METADATA_SEEDS: ManagedUserMeta[] = [
  {
    createdAt: DEFAULT_TIMESTAMP,
    deptName: '平台研发中心',
    employeeCode: 'E0001',
    hrUserId: 'hr-vben',
    id: 'user-vben',
    isSystem: true,
    source: 'seed',
    status: 1,
    updatedAt: DEFAULT_TIMESTAMP,
    username: 'vben',
  },
  {
    createdAt: DEFAULT_TIMESTAMP,
    deptName: '系统运营组',
    employeeCode: 'E0002',
    hrUserId: 'hr-admin',
    id: 'user-admin',
    isSystem: true,
    source: 'seed',
    status: 1,
    updatedAt: DEFAULT_TIMESTAMP,
    username: 'admin',
  },
  {
    createdAt: DEFAULT_TIMESTAMP,
    deptName: '业务支持组',
    employeeCode: 'E0003',
    hrUserId: 'hr-jack',
    id: 'user-jack',
    isSystem: false,
    source: 'seed',
    status: 1,
    updatedAt: DEFAULT_TIMESTAMP,
    username: 'jack',
  },
];

const HR_USER_POOL: HrUserCandidate[] = [
  {
    deptName: '平台研发中心',
    employeeCode: 'E0001',
    hrUserId: 'hr-vben',
    realName: 'Vben',
    username: 'vben',
  },
  {
    deptName: '系统运营组',
    employeeCode: 'E0002',
    hrUserId: 'hr-admin',
    realName: 'Admin',
    username: 'admin',
  },
  {
    deptName: '业务支持组',
    employeeCode: 'E0003',
    hrUserId: 'hr-jack',
    realName: 'Jack',
    username: 'jack',
  },
  {
    deptName: '数据产品部',
    employeeCode: 'E1032',
    hrUserId: 'hr-mia',
    realName: 'Mia Chen',
    username: 'mia',
  },
  {
    deptName: '流程运营部',
    employeeCode: 'E1088',
    hrUserId: 'hr-olivia',
    realName: 'Olivia Wang',
    username: 'olivia',
  },
  {
    deptName: '风控治理部',
    employeeCode: 'E1126',
    hrUserId: 'hr-ethan',
    realName: 'Ethan Li',
    username: 'ethan',
  },
  {
    deptName: '业务分析部',
    employeeCode: 'E1150',
    hrUserId: 'hr-sophia',
    realName: 'Sophia Xu',
    username: 'sophia',
  },
];

let userMetaRecords = createSeedMetaRecords();

function cloneCredential(user: UserInfo): UserInfo {
  return {
    ...user,
    roles: [...user.roles],
  };
}

function createSeedMetaRecords() {
  return USER_METADATA_SEEDS.map((item) => ({ ...item }));
}

function ensureCredentialByUsername(username: string) {
  const user = MOCK_USERS.find((item) => item.username === username);

  if (!user) {
    throw new Error(`User ${username} not found`);
  }

  return user;
}

function ensureMetaById(userId: string) {
  const userMeta = userMetaRecords.find((item) => item.id === userId);

  if (!userMeta) {
    throw new Error(`Managed user ${userId} not found`);
  }

  return userMeta;
}

function findHrCandidate(hrUserId: string) {
  return HR_USER_POOL.find((item) => item.hrUserId === hrUserId);
}

function ensureHrCandidate(hrUserId: string) {
  const candidate = findHrCandidate(hrUserId);

  if (!candidate) {
    throw new Error(`HR user ${hrUserId} not found`);
  }

  return candidate;
}

function normalizeText(value: unknown) {
  return typeof value === 'string' ? value.trim() : '';
}

function normalizeManagedUserInput(input: Partial<CreateManagedUserInput>) {
  return {
    deptName: normalizeText(input.deptName),
    employeeCode: normalizeText(input.employeeCode),
    realName: normalizeText(input.realName),
    roleCode: normalizeText(input.roleCode),
    username: normalizeText(input.username),
  };
}

function ensureRoleCode(roleCode: string) {
  const exists = getRoleList().some((role) => role.code === roleCode);

  if (!exists) {
    throw new Error(`Role ${roleCode} not found`);
  }
}

function ensureUniqueEmployeeCode(employeeCode: string, excludeUserId?: string) {
  const conflict = userMetaRecords.find(
    (item) => item.id !== excludeUserId && item.employeeCode === employeeCode,
  );

  if (conflict) {
    throw new Error(`Employee code ${employeeCode} already exists`);
  }
}

function ensureUniqueUsername(username: string, excludeUserId?: string) {
  const conflict = userMetaRecords.find(
    (item) => item.id !== excludeUserId && item.username === username,
  );

  if (conflict) {
    throw new Error(`Username ${username} already exists`);
  }
}

function syncCredentialRoleSnapshot(username: string) {
  const user = ensureCredentialByUsername(username);

  user.roles = getRoleCodesForUsername(username);
}

function nextManagedUserId(nextNumericId: number) {
  return `user-${nextNumericId}`;
}

function nextNumericUserId() {
  return MOCK_USERS.reduce((maxId, user) => Math.max(maxId, user.id), -1) + 1;
}

function toManagedUserRecord(userMeta: ManagedUserMeta): ManagedUserRecord {
  const credential = ensureCredentialByUsername(userMeta.username);
  const roleCode = getRoleCodesForUsername(userMeta.username)[0] ?? '';
  const roleName =
    getRoleList().find((role) => role.code === roleCode)?.name ?? '';

  return {
    ...userMeta,
    realName: credential.realName,
    roleCode,
    roleName,
    username: credential.username,
  };
}

export function resetUserManagementState() {
  MOCK_USERS.splice(0, MOCK_USERS.length, ...USER_CREDENTIAL_SEEDS.map(cloneCredential));
  userMetaRecords = createSeedMetaRecords();
}

export function getManagedUserList() {
  return userMetaRecords.map(toManagedUserRecord);
}

export function getHrUserCandidates(keyword = '', includeUserId?: string) {
  const normalizedKeyword = keyword.trim().toLowerCase();
  const currentUser = includeUserId
    ? userMetaRecords.find((item) => item.id === includeUserId)
    : null;
  const occupiedHrIds = new Set(
    userMetaRecords
      .filter((item) => item.id !== currentUser?.id)
      .map((item) => item.hrUserId),
  );

  return HR_USER_POOL.filter((candidate) => !occupiedHrIds.has(candidate.hrUserId))
    .filter((candidate) => {
      if (!normalizedKeyword) {
        return true;
      }

      return (
        candidate.realName.toLowerCase().includes(normalizedKeyword) ||
        candidate.username.toLowerCase().includes(normalizedKeyword) ||
        candidate.employeeCode.toLowerCase().includes(normalizedKeyword) ||
        candidate.deptName.toLowerCase().includes(normalizedKeyword)
      );
    })
    .map((candidate) => ({ ...candidate }));
}

export function createManagedUser(input: CreateManagedUserInput) {
  const normalizedInput = normalizeManagedUserInput(input);

  if (!normalizedInput.realName) {
    throw new Error('realName is required');
  }

  if (!normalizedInput.username) {
    throw new Error('username is required');
  }

  if (!normalizedInput.employeeCode) {
    throw new Error('employeeCode is required');
  }

  if (!normalizedInput.deptName) {
    throw new Error('deptName is required');
  }

  if (!normalizedInput.roleCode) {
    throw new Error('roleCode is required');
  }

  ensureUniqueEmployeeCode(normalizedInput.employeeCode);
  ensureUniqueUsername(normalizedInput.username);
  ensureRoleCode(normalizedInput.roleCode);

  const numericUserId = nextNumericUserId();
  const managedUserId = nextManagedUserId(numericUserId);

  MOCK_USERS.push({
    homePath: DEFAULT_HOME_PATH,
    id: numericUserId,
    password: DEFAULT_PASSWORD,
    realName: normalizedInput.realName,
    roles: [],
    username: normalizedInput.username,
  });

  userMetaRecords = [
    ...userMetaRecords,
    {
      createdAt: DEFAULT_TIMESTAMP,
      deptName: normalizedInput.deptName,
      employeeCode: normalizedInput.employeeCode,
      hrUserId: `manual-${managedUserId}`,
      id: managedUserId,
      isSystem: false,
      source: 'manual',
      status: input.status === 0 ? 0 : 1,
      updatedAt: DEFAULT_TIMESTAMP,
      username: normalizedInput.username,
    },
  ];

  setExclusiveRoleForUsername(normalizedInput.username, normalizedInput.roleCode);
  syncCredentialRoleSnapshot(normalizedInput.username);

  return toManagedUserRecord(ensureMetaById(managedUserId));
}

export function updateManagedUser(userId: string, input: UpdateManagedUserInput) {
  const currentMeta = ensureMetaById(userId);
  const currentCredential = ensureCredentialByUsername(currentMeta.username);
  const normalizedInput = normalizeManagedUserInput(input);

  let nextMeta: ManagedUserMeta = { ...currentMeta };
  let nextUsername = currentMeta.username;

  if (currentMeta.isSystem) {
    if (
      normalizedInput.realName ||
      normalizedInput.username ||
      normalizedInput.employeeCode ||
      normalizedInput.deptName
    ) {
      throw new Error('Cannot modify protected system user profile');
    }

    if (input.status === 0) {
      throw new Error('Cannot freeze protected system user');
    }
  }

  if (normalizedInput.username && normalizedInput.username !== currentMeta.username) {
    ensureUniqueUsername(normalizedInput.username, userId);
    nextUsername = normalizedInput.username;
    currentCredential.username = normalizedInput.username;
    replaceRoleBindingUsername(currentMeta.username, normalizedInput.username);
    nextMeta.username = normalizedInput.username;
  }

  if (normalizedInput.realName) {
    currentCredential.realName = normalizedInput.realName;
  }

  if (
    normalizedInput.employeeCode &&
    normalizedInput.employeeCode !== currentMeta.employeeCode
  ) {
    ensureUniqueEmployeeCode(normalizedInput.employeeCode, userId);
    nextMeta.employeeCode = normalizedInput.employeeCode;
  }

  if (normalizedInput.deptName) {
    nextMeta.deptName = normalizedInput.deptName;
  }

  if (typeof input.status === 'number') {
    nextMeta.status = input.status === 0 ? 0 : 1;
  }

  nextMeta.updatedAt = DEFAULT_TIMESTAMP;
  userMetaRecords = userMetaRecords.map((item) => (item.id === userId ? nextMeta : item));

  if (normalizedInput.roleCode) {
    ensureRoleCode(normalizedInput.roleCode);
    setExclusiveRoleForUsername(nextUsername, normalizedInput.roleCode);
  }

  syncCredentialRoleSnapshot(nextUsername);

  return toManagedUserRecord(ensureMetaById(userId));
}

export function deleteManagedUser(userId: string) {
  const userMeta = ensureMetaById(userId);

  if (userMeta.isSystem) {
    throw new Error('Cannot delete protected system user');
  }

  userMetaRecords = userMetaRecords.filter((item) => item.id !== userId);
  clearRoleBindingsForUsername(userMeta.username);

  const credentialIndex = MOCK_USERS.findIndex(
    (item) => item.username === userMeta.username,
  );
  if (credentialIndex >= 0) {
    MOCK_USERS.splice(credentialIndex, 1);
  }

  return getManagedUserList();
}

export function findManagedAuthUserByUsername(username: string) {
  const userMeta = userMetaRecords.find((item) => item.username === username);

  if (!userMeta || userMeta.status !== 1) {
    return null;
  }

  const credential = MOCK_USERS.find((item) => item.username === username);

  if (!credential) {
    return null;
  }

  return cloneCredential(credential);
}

export function resolveManagedUserInfoByUsername(
  username: string,
): null | Omit<UserInfo, 'password'> {
  const credential = findManagedAuthUserByUsername(username);

  if (!credential) {
    return null;
  }

  const { password: _password, ...userInfo } = credential;

  return {
    ...userInfo,
    roles: getRoleCodesForUsername(credential.username),
  };
}
