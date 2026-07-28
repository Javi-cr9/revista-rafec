export type ContentOverrides = Partial<Record<string, unknown>>

export function applyPatch<T>(base: T, patch: unknown): T {
  if (patch === undefined || patch === null) {
    return base
  }
  if (typeof patch !== 'object' || Array.isArray(base) !== Array.isArray(patch)) {
    return patch as T
  }
  if (Array.isArray(patch)) {
    return patch as T
  }

  const result = { ...(base as object) } as Record<string, unknown>
  const patchObj = patch as Record<string, unknown>

  for (const key of Object.keys(patchObj)) {
    const baseVal = (base as Record<string, unknown>)[key]
    const patchVal = patchObj[key]

    if (Array.isArray(patchVal)) {
      result[key] = patchVal
    } else if (
      patchVal &&
      typeof patchVal === 'object' &&
      baseVal &&
      typeof baseVal === 'object' &&
      !Array.isArray(baseVal)
    ) {
      result[key] = applyPatch(baseVal, patchVal)
    } else {
      result[key] = patchVal
    }
  }

  return result as T
}

export function getByPath(obj: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((acc, key) => {
    if (acc && typeof acc === 'object' && key in (acc as Record<string, unknown>)) {
      return (acc as Record<string, unknown>)[key]
    }
    return undefined
  }, obj)
}

export function setByPath(
  obj: Record<string, unknown>,
  path: string,
  value: unknown,
): Record<string, unknown> {
  const keys = path.split('.')
  const root = { ...obj }
  let cursor: Record<string, unknown> = root

  for (let i = 0; i < keys.length - 1; i += 1) {
    const key = keys[i]
    const next = cursor[key]
    const branch =
      next && typeof next === 'object' && !Array.isArray(next)
        ? { ...(next as Record<string, unknown>) }
        : {}
    cursor[key] = branch
    cursor = branch
  }

  cursor[keys[keys.length - 1]] = value
  return root
}
