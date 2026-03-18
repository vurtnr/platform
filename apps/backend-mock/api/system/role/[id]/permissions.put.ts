import { defineEventHandler, getRouterParam, readBody, setResponseStatus } from 'h3';
import { verifyAccessToken } from '~/utils/jwt-utils';
import { updateRolePermissions } from '~/utils/role-management';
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
  const nodeIds = Array.isArray(body?.nodeIds)
    ? body.nodeIds.map((item: unknown) => Number(item)).filter(Number.isFinite)
    : [];

  try {
    return useResponseSuccess(updateRolePermissions(id, nodeIds));
  } catch (error) {
    setResponseStatus(event, 400);
    return useResponseError(
      'BadRequestException',
      error instanceof Error ? error.message : 'update role permissions failed',
    );
  }
});
