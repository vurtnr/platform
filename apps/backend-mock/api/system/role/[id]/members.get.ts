import { eventHandler, getRouterParam, setResponseStatus } from 'h3';
import { verifyAccessToken } from '~/utils/jwt-utils';
import { getMembersForRole } from '~/utils/role-management';
import {
  unAuthorizedResponse,
  useResponseError,
  useResponseSuccess,
} from '~/utils/response';

export default eventHandler(async (event) => {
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
    return useResponseSuccess(getMembersForRole(id));
  } catch (error) {
    setResponseStatus(event, 400);
    return useResponseError(
      'BadRequestException',
      error instanceof Error ? error.message : 'get role members failed',
    );
  }
});
