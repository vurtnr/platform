import { eventHandler, getQuery, setResponseStatus } from 'h3';
import { verifyAccessToken } from '~/utils/jwt-utils';
import { getMemberCandidates } from '~/utils/role-management';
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

  const { keyword, roleId } = getQuery(event);
  if (!roleId) {
    setResponseStatus(event, 400);
    return useResponseError('BadRequestException', 'roleId is required');
  }

  try {
    return useResponseSuccess(
      getMemberCandidates(String(roleId), keyword ? String(keyword) : undefined),
    );
  } catch (error) {
    setResponseStatus(event, 400);
    return useResponseError(
      'BadRequestException',
      error instanceof Error ? error.message : 'get member candidates failed',
    );
  }
});
