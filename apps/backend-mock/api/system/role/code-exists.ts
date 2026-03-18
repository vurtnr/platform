import { eventHandler, getQuery } from 'h3';
import { verifyAccessToken } from '~/utils/jwt-utils';
import { roleCodeExists } from '~/utils/role-management';
import { unAuthorizedResponse, useResponseSuccess } from '~/utils/response';

export default eventHandler(async (event) => {
  const userinfo = verifyAccessToken(event);
  if (!userinfo) {
    return unAuthorizedResponse(event);
  }

  const { code, id } = getQuery(event);

  return useResponseSuccess(
    roleCodeExists(String(code ?? ''), id ? String(id) : undefined),
  );
});
