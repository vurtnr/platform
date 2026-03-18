import { defineEventHandler, getRouterParam, readBody, setResponseStatus } from 'h3';
import { verifyAccessToken } from '~/utils/jwt-utils';
import { addRoleMembers } from '~/utils/role-management';
import {
  unAuthorizedResponse,
  useResponseError,
  useResponseSuccess,
} from '~/utils/response';

export default defineEventHandler(async (event) => {
  const userinfo = verifyAccessToken(event);
  if (!userinfo) {
    return unAuthorizedResponse(event);
  }

  const id = String(getRouterParam(event, 'id') ?? '');
  if (!id) {
    setResponseStatus(event, 400);
    return useResponseError('BadRequestException', 'valid id is required');
  }

  const body = await readBody(event);
  const userIds = Array.isArray(body?.userIds)
    ? body.userIds.map((item: unknown) => String(item))
    : [];

  if (!userIds.length) {
    setResponseStatus(event, 400);
    return useResponseError('BadRequestException', 'userIds are required');
  }

  try {
    return useResponseSuccess(addRoleMembers(id, userIds));
  } catch (error) {
    setResponseStatus(event, 400);
    return useResponseError(
      'BadRequestException',
      error instanceof Error ? error.message : 'add role members failed',
    );
  }
});
