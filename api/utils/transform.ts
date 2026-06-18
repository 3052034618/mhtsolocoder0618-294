function toCamelCase(str: string): string {
  return str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase())
}

function toSnakeCase(str: string): string {
  return str.replace(/([A-Z])/g, '_$1').toLowerCase()
}

export function snakeToCamel<T = Record<string, unknown>>(obj: unknown): T {
  if (obj === null || obj === undefined) {
    return obj as unknown as T
  }

  if (Array.isArray(obj)) {
    return obj.map((item) => snakeToCamel(item)) as unknown as T
  }

  if (typeof obj === 'object') {
    const result: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
      const camelKey = toCamelCase(key)
      result[camelKey] = snakeToCamel(value)
    }
    return result as T
  }

  return obj as T
}

export function camelToSnake<T = Record<string, unknown>>(obj: unknown): T {
  if (obj === null || obj === undefined) {
    return obj as unknown as T
  }

  if (Array.isArray(obj)) {
    return obj.map((item) => camelToSnake(item)) as unknown as T
  }

  if (typeof obj === 'object') {
    const result: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
      const snakeKey = toSnakeCase(key)
      result[snakeKey] = camelToSnake(value)
    }
    return result as T
  }

  return obj as T
}
