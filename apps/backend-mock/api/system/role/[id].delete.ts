import { defineEventHandler, getRouterParam, setResponseStatus } from 'h3';
import { verifyAccessToken } from '~/utils/jwt-utils';
import { deleteRole } from '~/utils/role-management';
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

  try {
    return useResponseSuccess(deleteRole(id));
  } catch (error) {
    setResponseStatus(event, 400);
    return useResponseError(
      'BadRequestException',
      error instanceof Error ? error.message : 'delete role failed',
    );
  }
});
