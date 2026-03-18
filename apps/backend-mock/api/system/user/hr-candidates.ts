import { eventHandler, getQuery } from 'h3';
import { verifyAccessToken } from '~/utils/jwt-utils';
import { unAuthorizedResponse, useResponseSuccess } from '~/utils/response';
import { getHrUserCandidates } from '~/utils/user-management';

export default eventHandler(async (event) => {
  const userInfo = verifyAccessToken(event);
  if (!userInfo) {
    return unAuthorizedResponse(event);
  }

  const { keyword, userId } = getQuery(event);

  return useResponseSuccess(
    getHrUserCandidates(String(keyword ?? ''), userId ? String(userId) : undefined),
  );
});
