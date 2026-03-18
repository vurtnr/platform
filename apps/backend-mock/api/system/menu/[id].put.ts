import { defineEventHandler, getRouterParam, readBody, setResponseStatus } from 'h3';
import { verifyAccessToken } from '~/utils/jwt-utils';
import { updateMenuManagementNode } from '~/utils/menu-management';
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

  const id = Number(getRouterParam(event, 'id'));
  if (!Number.isFinite(id)) {
    setResponseStatus(event, 400);
    return useResponseError('BadRequestException', 'valid id is required');
  }

  try {
    return useResponseSuccess(updateMenuManagementNode(id, await readBody(event)));
  } catch (error) {
    setResponseStatus(event, 400);
    return useResponseError(
      'BadRequestException',
      error instanceof Error ? error.message : 'update failed',
    );
  }
});
