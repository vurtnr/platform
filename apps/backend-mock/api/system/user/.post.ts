import { defineEventHandler, readBody, setResponseStatus } from 'h3';
import { verifyAccessToken } from '~/utils/jwt-utils';
import {
  unAuthorizedResponse,
  useResponseError,
  useResponseSuccess,
} from '~/utils/response';
import { createManagedUser } from '~/utils/user-management';

export default defineEventHandler(async (event) => {
  const userInfo = verifyAccessToken(event);
  if (!userInfo) {
    return unAuthorizedResponse(event);
  }

  try {
    const body =
      (await readBody<Partial<Parameters<typeof createManagedUser>[0]>>(event)) ?? {};

    return useResponseSuccess(
      createManagedUser(body as Parameters<typeof createManagedUser>[0]),
    );
  } catch (error) {
    setResponseStatus(event, 400);
    return useResponseError(
      'BadRequestException',
      error instanceof Error ? error.message : 'create user failed',
    );
  }
});
