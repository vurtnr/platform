import { eventHandler, getQuery } from 'h3';
import { verifyAccessToken } from '~/utils/jwt-utils';
import { getMenuManagementTree, nameExists } from '~/utils/menu-management';
import { unAuthorizedResponse, useResponseSuccess } from '~/utils/response';

export default eventHandler(async (event) => {
  const userinfo = verifyAccessToken(event);
  if (!userinfo) {
    return unAuthorizedResponse(event);
  }
  const { id, name } = getQuery(event);

  return useResponseSuccess(
    nameExists(
      getMenuManagementTree(),
      String(name ?? ''),
      id ? Number(id) : undefined,
    ),
  );
});
