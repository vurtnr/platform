import { defineEventHandler, getRouterParam, setResponseStatus } from 'h3';
import { verifyAccessToken } from '~/utils/jwt-utils';
import { removeRoleMember } from '~/utils/role-management';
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
  const userId = String(getRouterParam(event, 'userId') ?? '');
  if (!id || !userId) {
    setResponseStatus(event, 400);
    return useResponseError('BadRequestException', 'valid id and userId are required');
  }

  try {
    return useResponseSuccess(removeRoleMember(id, userId));
  } catch (error) {
    setResponseStatus(event, 400);
    return useResponseError(
      'BadRequestException',
      error instanceof Error ? error.message : 'remove role member failed',
    );
  }
});
