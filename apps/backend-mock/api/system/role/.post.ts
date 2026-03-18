import { defineEventHandler, readBody, setResponseStatus } from 'h3';
import { verifyAccessToken } from '~/utils/jwt-utils';
import { createRole } from '~/utils/role-management';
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
  if (!body?.code || !body?.name) {
    setResponseStatus(event, 400);
    return useResponseError('BadRequestException', 'code and name are required');
  }

  try {
    return useResponseSuccess(
      createRole({
        code: String(body.code),
        name: String(body.name),
        remark: body.remark ? String(body.remark) : '',
        status: Number(body.status) === 0 ? 0 : 1,
      }),
    );
  } catch (error) {
    setResponseStatus(event, 400);
    return useResponseError(
      'BadRequestException',
      error instanceof Error ? error.message : 'create role failed',
    );
  }
});
