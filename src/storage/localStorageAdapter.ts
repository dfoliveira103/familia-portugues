import { emptyState, type AppState, type StorageAdapter } from './types'

const KEY = 'familia-portugues:v1'

/** Fills fields added after the state was first saved. */
export function migrate(raw: unknown): AppState | null {
  if (!raw || typeof raw !== 'object') return null
  const base = emptyState()
  const s = raw as Partial<AppState>
  return {
    ...base,
    ...s,
    version: 1,
    settings: { ...base.settings, ...s.settings },
    progress: { ...base.progress, ...s.progress },
  }
}

export class LocalStorageAdapter implements StorageAdapter {
  private readonly key: string
  constructor(key = KEY) {
    this.key = key
  }

  async load(): Promise<AppState | null> {
    try {
      const text = localStorage.getItem(this.key)
      return text ? migrate(JSON.parse(text)) : null
    } catch {
      return null
    }
  }

  async save(state: AppState): Promise<void> {
    try {
      localStorage.setItem(this.key, JSON.stringify(state))
    } catch {
      // Storage can be unavailable (private mode, sandboxed frames): keep running in memory.
    }
  }

  async clear(): Promise<void> {
    try {
      localStorage.removeItem(this.key)
    } catch {
      // ignore
    }
  }
}
