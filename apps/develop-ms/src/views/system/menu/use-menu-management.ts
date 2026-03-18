import { computed, ref } from 'vue';

import { preferences } from '@vben/preferences';
import { useUserStore } from '@vben/stores';

import { message } from 'antdv-next';

import {
  checkMenuAuthCodeExistsApi,
  checkMenuNameExistsApi,
  checkMenuPathExistsApi,
  createMenuManagementNodeApi,
  deleteMenuManagementNodeApi,
  getMenuManagementListApi,
  sortMenuManagementNodeApi,
  updateMenuManagementNodeApi,
} from '#/api';
import { $t } from '#/locales';
import { router } from '#/router';
import { refreshAccessState } from '#/router/refresh-access';

import {
  canDropWorkspaceNode,
  createMenuManagementDraft,
  filterWorkspaceTree,
  findFirstAccessiblePath,
  findMenuManagementNode,
  findMenuManagementParentId,
  findNewNodeId,
  getButtonNodes,
  getRoleOptions,
  getWorkspaceNodeIds,
  resolveParentNodeTitle,
  resolveSelectedNodeId,
  toMenuManagementDraft,
  toMenuManagementPayload,
} from './menu-management.helper';
import type {
  MenuManagementDraft,
  MenuManagementNode,
  MenuManagementSortPayload,
} from './menu-management.helper';

type FormMode = 'create' | 'edit';

function isMissingRoute(path: string) {
  const resolved = router.resolve(path);
  return (
    resolved.name === 'FallbackNotFound' ||
    resolved.matched.at(-1)?.name === 'FallbackNotFound'
  );
}

export function useMenuManagement() {
  const userStore = useUserStore();

  const keyword = ref('');
  const selectedId = ref<number>();
  const tree = ref<MenuManagementNode[]>([]);
  const expandedKeys = ref<number[]>([]);
  const treeLoading = ref(false);
  const mutationLoading = ref(false);
  const formMode = ref<FormMode>('edit');
  const createDraft = ref<MenuManagementDraft | null>(null);

  const workspaceTree = computed(() =>
    filterWorkspaceTree(tree.value, keyword.value),
  );
  const selectedNode = computed(() =>
    findMenuManagementNode(tree.value, selectedId.value),
  );
  const currentDraft = computed(() => {
    return formMode.value === 'create'
      ? createDraft.value
      : selectedNode.value
        ? toMenuManagementDraft(selectedNode.value)
        : null;
  });
  const currentButtons = computed(() => getButtonNodes(selectedNode.value));
  const currentParentLabel = computed(() =>
    resolveParentNodeTitle(tree.value, currentDraft.value?.pid),
  );
  const roleOptions = computed(() => getRoleOptions(tree.value));
  const visibleExpandedKeys = computed(() => {
    return keyword.value.trim()
      ? getWorkspaceNodeIds(workspaceTree.value)
      : expandedKeys.value;
  });

  function syncTreeState(nextTree: MenuManagementNode[], preferredId?: number) {
    tree.value = nextTree;

    const allWorkspaceIds = getWorkspaceNodeIds(nextTree);
    expandedKeys.value = allWorkspaceIds.length
      ? expandedKeys.value.length
        ? [
            ...new Set(
              expandedKeys.value
                .filter((id) => allWorkspaceIds.includes(id))
                .concat(
                  typeof preferredId === 'number' ? [preferredId] : [],
                ),
            ),
          ]
        : allWorkspaceIds
      : [];

    if (!expandedKeys.value.length && allWorkspaceIds.length) {
      expandedKeys.value = allWorkspaceIds;
    }

    selectedId.value = resolveSelectedNodeId(
      nextTree,
      preferredId ?? selectedId.value,
    );
  }

  async function syncRuntimeAccess() {
    const { accessibleMenus } = await refreshAccessState();
    const currentPath = router.currentRoute.value.fullPath;

    if (!isMissingRoute(currentPath)) {
      return;
    }

    const preferredPath =
      userStore.userInfo?.homePath || preferences.app.defaultHomePath;
    const fallbackPath =
      !isMissingRoute(preferredPath)
        ? preferredPath
        : findFirstAccessiblePath(accessibleMenus) ||
          preferences.app.defaultHomePath;

    if (fallbackPath && fallbackPath !== router.currentRoute.value.path) {
      await router.replace(fallbackPath);
    }
  }

  async function validateDraft(
    draft: MenuManagementDraft,
    options: { buttonId?: number; isButton?: boolean } = {},
  ) {
    const currentEditingId =
      formMode.value === 'edit' ? selectedNode.value?.id : undefined;
    const name = draft.name.trim();

    if (
      await checkMenuNameExistsApi(
        name,
        options.isButton ? options.buttonId : currentEditingId,
      )
    ) {
      message.error(
        $t('ui.formRules.alreadyExists', [$t('system.menu.menuName'), name]),
      );
      return false;
    }

    if (options.isButton) {
      const authCode = draft.authCode.trim();
      if (await checkMenuAuthCodeExistsApi(authCode, options.buttonId)) {
        message.error(
          $t('ui.formRules.alreadyExists', [
            $t('system.menu.authCode'),
            authCode,
          ]),
        );
        return false;
      }
      return true;
    }

    const path = (draft.path ?? '').trim();
    if (await checkMenuPathExistsApi(path, currentEditingId)) {
      message.error(
        $t('ui.formRules.alreadyExists', [$t('system.menu.path'), path]),
      );
      return false;
    }

    return true;
  }

  async function loadTree(preferredId?: number) {
    treeLoading.value = true;

    try {
      const nextTree = await getMenuManagementListApi();
      syncTreeState(nextTree, preferredId);
    } finally {
      treeLoading.value = false;
    }
  }

  function selectNode(id: number) {
    selectedId.value = id;
    formMode.value = 'edit';
    createDraft.value = null;
  }

  function startCreate(
    type: 'catalog' | 'menu',
    sourceNode?: MenuManagementNode | null,
  ) {
    createDraft.value = createMenuManagementDraft(
      type,
      sourceNode ?? selectedNode.value,
    );
    formMode.value = 'create';
  }

  function cancelCreate() {
    formMode.value = 'edit';
    createDraft.value = null;
  }

  async function saveMenuDraft(draft: MenuManagementDraft) {
    if (!(await validateDraft(draft))) {
      return false;
    }

    mutationLoading.value = true;

    try {
      const payload = toMenuManagementPayload(draft);
      const previousTree = tree.value;
      const currentNodeId = selectedNode.value?.id;
      const nextTree =
        formMode.value === 'create'
          ? await createMenuManagementNodeApi(payload)
          : await updateMenuManagementNodeApi(currentNodeId!, payload);
      const preferredId =
        formMode.value === 'create'
          ? findNewNodeId(previousTree, nextTree)
          : currentNodeId;

      formMode.value = 'edit';
      createDraft.value = null;
      syncTreeState(nextTree, preferredId);
      await syncRuntimeAccess();

      message.success($t('ui.actionMessage.operationSuccess'));
      return true;
    } catch {
      message.error($t('ui.actionMessage.operationFailed'));
      return false;
    } finally {
      mutationLoading.value = false;
    }
  }

  async function saveButtonDraft(
    draft: MenuManagementDraft,
    buttonId?: number,
  ) {
    if (!(await validateDraft(draft, { buttonId, isButton: true }))) {
      return false;
    }

    mutationLoading.value = true;

    try {
      const payload = toMenuManagementPayload({
        ...draft,
        pid: selectedNode.value?.id,
        type: 'button',
      });
      const nextTree = buttonId
        ? await updateMenuManagementNodeApi(buttonId, payload)
        : await createMenuManagementNodeApi(payload);

      syncTreeState(nextTree, selectedNode.value?.id);
      await syncRuntimeAccess();

      message.success($t('ui.actionMessage.operationSuccess'));
      return true;
    } catch {
      message.error($t('ui.actionMessage.operationFailed'));
      return false;
    } finally {
      mutationLoading.value = false;
    }
  }

  async function deleteNode(id: number) {
    mutationLoading.value = true;

    try {
      const nextTree = await deleteMenuManagementNodeApi(id);
      const fallbackId =
        selectedId.value === id
          ? findMenuManagementParentId(tree.value, id)
          : selectedId.value;

      syncTreeState(nextTree, fallbackId);
      await syncRuntimeAccess();

      message.success($t('ui.actionMessage.operationSuccess'));
      return true;
    } catch {
      message.error($t('ui.actionMessage.operationFailed'));
      return false;
    } finally {
      mutationLoading.value = false;
    }
  }

  async function deleteButton(id: number) {
    mutationLoading.value = true;

    try {
      const nextTree = await deleteMenuManagementNodeApi(id);
      syncTreeState(nextTree, selectedNode.value?.id);
      await syncRuntimeAccess();

      message.success($t('ui.actionMessage.operationSuccess'));
      return true;
    } catch {
      message.error($t('ui.actionMessage.operationFailed'));
      return false;
    } finally {
      mutationLoading.value = false;
    }
  }

  async function sortWorkspaceNode(payload: MenuManagementSortPayload) {
    if (!canDropWorkspaceNode(tree.value, payload)) {
      message.error($t('ui.actionMessage.operationFailed'));
      return false;
    }

    mutationLoading.value = true;

    try {
      const nextTree = await sortMenuManagementNodeApi(payload);
      syncTreeState(nextTree, selectedId.value ?? payload.draggedId);
      await syncRuntimeAccess();

      message.success($t('ui.actionMessage.operationSuccess'));
      return true;
    } catch {
      message.error($t('ui.actionMessage.operationFailed'));
      return false;
    } finally {
      mutationLoading.value = false;
    }
  }

  function expandAll() {
    expandedKeys.value = getWorkspaceNodeIds(tree.value);
  }

  function collapseAll() {
    expandedKeys.value = [];
  }

  return {
    cancelCreate,
    collapseAll,
    currentButtons,
    currentDraft,
    currentParentLabel,
    deleteButton,
    deleteNode,
    expandAll,
    expandedKeys,
    formMode,
    keyword,
    loadTree,
    mutationLoading,
    roleOptions,
    saveButtonDraft,
    saveMenuDraft,
    selectNode,
    selectedId,
    selectedNode,
    setExpandedKeys: (keys: number[]) => {
      expandedKeys.value = keys;
    },
    sortWorkspaceNode,
    startCreate,
    tree,
    treeLoading,
    visibleExpandedKeys,
    workspaceTree,
  };
}
