import type { MenuScopeGroup, MenuScopeItem } from '@/core/navigation/menu-scope-config'

export const hasAnyScope = (requiredScopes: string[], ownerScopes: string[]) => {
  if (!requiredScopes.length) {
    return true
  }

  return requiredScopes.some(scope => ownerScopes.includes(scope))
}

const isItemVisible = (item: MenuScopeItem, ownerScopes: string[]) => {
  if (!hasAnyScope(item.scope, ownerScopes)) {
    return false
  }

  if (!item.children?.length) {
    return Boolean(item.path)
  }

  return item.children.some(child => hasAnyScope(child.scope, ownerScopes))
}

export const filterMenuByScopes = (groups: MenuScopeGroup[], ownerScopes: string[]) => {
  return groups
    .map(group => {
      const items = group.items
        .filter(item => isItemVisible(item, ownerScopes))
        .map(item => {
          if (!item.children?.length) {
            return item
          }

          return {
            ...item,
            children: item.children.filter(child => hasAnyScope(child.scope, ownerScopes)),
          }
        })

      return {
        ...group,
        items,
      }
    })
    .filter(group => group.items.length > 0)
}

export const getFirstAccessiblePath = (groups: MenuScopeGroup[], ownerScopes: string[]) => {
  const filteredGroups = filterMenuByScopes(groups, ownerScopes)

  for (const group of filteredGroups) {
    for (const item of group.items) {
      if (item.path) {
        return item.path
      }

      if (item.children?.length) {
        return item.children[0]?.path
      }
    }
  }

  return null
}

export const getFirstMenuPath = (groups: MenuScopeGroup[]) => {
  for (const group of groups) {
    for (const item of group.items) {
      if (item.path) {
        return item.path
      }

      if (item.children?.length) {
        return item.children[0]?.path
      }
    }
  }

  return null
}

export const collectAllScopesFromMenu = (groups: MenuScopeGroup[]) => {
  const scopes = new Set<string>()

  groups.forEach(group => {
    group.items.forEach(item => {
      item.scope.forEach(scope => scopes.add(scope))
      item.children?.forEach(child => child.scope.forEach(scope => scopes.add(scope)))
    })
  })

  return Array.from(scopes)
}
