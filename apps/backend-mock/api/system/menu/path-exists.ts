import { eventHandler, getQuery } from 'h3';
import { verifyAccessToken } from '~/utils/jwt-utils';
import { getMenuManagementTree, pathExists } from '~/utils/menu-management';
import { unAuthorizedResponse, useResponseSuccess } from '~/utils/response';

export default eventHandler(async (event) => {
  const userinfo = verifyAccessToken(event);
  if (!userinfo) {
    return unAuthorizedResponse(event);
  }
  const { id, path } = getQuery(event);

  return useResponseSuccess(
    pathExists(
      getMenuManagementTree(),
      String(path ?? ''),
      id ? Number(id) : undefined,
    ),
  );
});
