import { eventHandler, getQuery } from 'h3';
import { verifyAccessToken } from '~/utils/jwt-utils';
import { usePageResponseSuccess, unAuthorizedResponse } from '~/utils/response';
import { getManagedUserList } from '~/utils/user-management';

export default eventHandler(async (event) => {
  const userInfo = verifyAccessToken(event);
  if (!userInfo) {
    return unAuthorizedResponse(event);
  }

  const {
    employeeCode,
    keyword,
    page = 1,
    pageSize = 20,
    realName,
    roleCode,
    status,
    username,
  } = getQuery(event);
  let listData = getManagedUserList();

  if (keyword) {
    const normalizedKeyword = String(keyword).toLowerCase();
    listData = listData.filter((item) => {
      return (
        item.realName.toLowerCase().includes(normalizedKeyword) ||
        item.username.toLowerCase().includes(normalizedKeyword) ||
        item.employeeCode.toLowerCase().includes(normalizedKeyword) ||
        item.deptName.toLowerCase().includes(normalizedKeyword) ||
        item.roleName.toLowerCase().includes(normalizedKeyword)
      );
    });
  }
  if (realName) {
    listData = listData.filter((item) =>
      item.realName.toLowerCase().includes(String(realName).toLowerCase()),
    );
  }
  if (username) {
    listData = listData.filter((item) =>
      item.username.toLowerCase().includes(String(username).toLowerCase()),
    );
  }
  if (employeeCode) {
    listData = listData.filter((item) =>
      item.employeeCode.toLowerCase().includes(String(employeeCode).toLowerCase()),
    );
  }
  if (roleCode) {
    listData = listData.filter((item) => item.roleCode === String(roleCode));
  }
  if (['0', '1'].includes(String(status))) {
    listData = listData.filter((item) => item.status === Number(status));
  }

  return usePageResponseSuccess(page as string, pageSize as string, listData);
});
