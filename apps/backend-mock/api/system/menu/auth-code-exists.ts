import { eventHandler, getQuery } from 'h3';
import { verifyAccessToken } from '~/utils/jwt-utils';
import {
  authCodeExists,
  getMenuManagementTree,
} from '~/utils/menu-management';
import { unAuthorizedResponse, useResponseSuccess } from '~/utils/response';

export default eventHandler(async (event) => {
  const userinfo = verifyAccessToken(event);
  if (!userinfo) {
    return unAuthorizedResponse(event);
  }

  const { authCode, id } = getQuery(event);

  return useResponseSuccess(
    authCodeExists(
      getMenuManagementTree(),
      String(authCode ?? ''),
      id ? Number(id) : undefined,
    ),
  );
});
