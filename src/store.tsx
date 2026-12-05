import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { Project, SaveStatus } from './types'
import { putBackup, putProject } from './lib/db'

interface Ctx {
  project: Project
  commit: (fn: (p: Project) => Project) => void
  replace: (p: Project) => void
  undo: () => void
  canUndo: boolean
  status: SaveStatus
  savedAt: number | null
}
const C = createContext<Ctx | null>(null)

export function useProject(): Ctx {
  const c = useContext(C)
  if (!c) throw new Error('useProject harus dipakai di dalam ProjectProvider')
  return c
}

export function ProjectProvider({ initial, children }: { initial: Project; children: ReactNode }) {
  const [project, setProject] = useState(initial)
  const ref = useRef(initial)
  const stack = useRef<Project[]>([])
  const lastPush = useRef(0)
  const [undoCount, setUndoCount] = useState(0)
  const [status, setStatus] = useState<SaveStatus>('saved')
  const [savedAt, setSavedAt] = useState<number | null>(null)
  const first = useRef(true)
  const lastBackup = useRef(0)

  const push = (prev: Project, force = false) => {
    const now = Date.now()
    if (force || now - lastPush.current > 700) {
      stack.current.push(prev)
      if (stack.current.length > 40) stack.current.shift()
      lastPush.current = now
    }
    setUndoCount(stack.current.length)
  }
  const commit = useCallback((fn: (p: Project) => Project) => {
    const prev = ref.current
    push(prev)
    const next = { ...fn(prev), updatedAt: Date.now() }
    ref.current = next
    setProject(next)
  }, [])
  const replace = useCallback((p: Project) => {
    push(ref.current, true)
    ref.current = { ...p, updatedAt: Date.now() }
    setProject(ref.current)
  }, [])
  const undo = useCallback(() => {
    const prev = stack.current.pop()
    if (!prev) return
    lastPush.current = 0
    ref.current = { ...prev, updatedAt: Date.now() }
    setProject(ref.current)
    setUndoCount(stack.current.length)
  }, [])

  useEffect(() => {
    if (first.current) { first.current = false; return }
    setStatus('saving')
    const t = setTimeout(() => {
      putProject(project)
        .then(() => {
          setStatus('saved')
          setSavedAt(Date.now())
          if (Date.now() - lastBackup.current > 120000) { lastBackup.current = Date.now(); void putBackup(project) }
        })
        .catch(() => setStatus('error'))
    }, 700)
    return () => clearTimeout(t)
  }, [project])

  useEffect(() => () => { void putProject(ref.current) }, [])

  const value = useMemo<Ctx>(() => ({ project, commit, replace, undo, canUndo: undoCount > 0, status, savedAt }), [project, commit, replace, undo, undoCount, status, savedAt])
  return <C.Provider value={value}>{children}</C.Provider>
}
