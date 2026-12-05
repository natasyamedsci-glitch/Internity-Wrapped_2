import type { Project } from '../types'
import { resolveMode } from '../lib/music'
import { FilePlayer } from './FilePlayer'
import { MusicPlayer } from './MusicPlayer'

export function MusicDock({ project }: { project: Project }) {
  const mode = resolveMode(project)
  const loop = !!project.musicLoop
  if (mode === 'audio') return <FilePlayer tracks={project.audio ?? []} loop={loop} />
  if (mode === 'spotify') return <MusicPlayer tracks={project.music ?? []} loop={loop} />
  return null
}
