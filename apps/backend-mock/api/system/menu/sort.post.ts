import { defineEventHandler, readBody, setResponseStatus } from 'h3';
import { verifyAccessToken } from '~/utils/jwt-utils';
import { sortMenuManagementNode } from '~/utils/menu-management';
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

  const body = await readBody(event);
  if (
    !Number.isFinite(Number(body?.draggedId)) ||
    !body?.placement ||
    !Number.isFinite(Number(body?.targetId))
  ) {
    setResponseStatus(event, 400);
    return useResponseError(
      'BadRequestException',
      'draggedId, placement, and targetId are required',
    );
  }

  try {
    return useResponseSuccess(sortMenuManagementNode(body));
  } catch (error) {
    setResponseStatus(event, 400);
    return useResponseError(
      'BadRequestException',
      error instanceof Error ? error.message : 'sort failed',
    );
  }
});
