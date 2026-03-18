import { eventHandler, getQuery } from 'h3';
import { verifyAccessToken } from '~/utils/jwt-utils';
import { getRoleList } from '~/utils/role-management';
import { unAuthorizedResponse, usePageResponseSuccess } from '~/utils/response';

export default eventHandler(async (event) => {
  const userinfo = verifyAccessToken(event);
  if (!userinfo) {
    return unAuthorizedResponse(event);
  }

  const {
    code,
    id,
    keyword,
    name,
    page = 1,
    pageSize = 20,
    remark,
    status,
  } = getQuery(event);
  let listData = getRoleList();

  if (keyword) {
    const normalizedKeyword = String(keyword).toLowerCase();
    listData = listData.filter((item) => {
      return (
        item.name.toLowerCase().includes(normalizedKeyword) ||
        item.code.toLowerCase().includes(normalizedKeyword) ||
        item.remark.toLowerCase().includes(normalizedKeyword)
      );
    });
  }
  if (name) {
    listData = listData.filter((item) =>
      item.name.toLowerCase().includes(String(name).toLowerCase()),
    );
  }
  if (code) {
    listData = listData.filter((item) =>
      item.code.toLowerCase().includes(String(code).toLowerCase()),
    );
  }
  if (id) {
    listData = listData.filter((item) => item.id.includes(String(id)));
  }
  if (remark) {
    listData = listData.filter((item) =>
      item.remark.toLowerCase().includes(String(remark).toLowerCase()),
    );
  }
  if (['0', '1'].includes(String(status))) {
    listData = listData.filter((item) => item.status === Number(status));
  }

  return usePageResponseSuccess(page as string, pageSize as string, listData);
});
