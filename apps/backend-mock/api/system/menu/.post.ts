import { defineEventHandler, readBody, setResponseStatus } from 'h3';
import { verifyAccessToken } from '~/utils/jwt-utils';
import { createMenuManagementNode } from '~/utils/menu-management';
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
  if (!body?.name || !body?.title || !body?.type) {
    setResponseStatus(event, 400);
    return useResponseError(
      'BadRequestException',
      'name, title, and type are required',
    );
  }

  try {
    return useResponseSuccess(createMenuManagementNode(body));
  } catch (error) {
    setResponseStatus(event, 400);
    return useResponseError(
      'BadRequestException',
      error instanceof Error ? error.message : 'create failed',
    );
  }
});
