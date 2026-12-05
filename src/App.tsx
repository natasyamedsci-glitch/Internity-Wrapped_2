import { useState } from 'react'
import type { Project } from './types'
import { ProjectProvider } from './store'
import { Library } from './Library'
import { Editor } from './editor/Editor'
import { PresentationMode } from './present/PresentationMode'
import { useProject } from './store'
import { ToyCursor } from './ToyCursor'
import { normalizeProject } from './lib/defaults'

type View = { kind: 'library' } | { kind: 'editor'; project: Project }

function Workspace({ initial, onLibrary }: { initial: Project; onLibrary: () => void }) {
  const [present, setPresent] = useState<number | null>(null)
  return (
    <ProjectProvider initial={initial}>
      <Editor onPresent={setPresent} onLibrary={onLibrary} />
      {present !== null && <Presenter start={present} onExit={() => setPresent(null)} />}
    </ProjectProvider>
  )
}
function Presenter({ start, onExit }: { start: number; onExit: () => void }) {
  const { project } = useProject()
  return <PresentationMode project={project} startIndex={start} onExit={onExit} />
}

export default function App() {
  const [view, setView] = useState<View>({ kind: 'library' })
  return (
    <>
      <ToyCursor />
      {view.kind === 'library' && <Library onOpen={(p) => setView({ kind: 'editor', project: normalizeProject(p) })} />}
      {view.kind === 'editor' && <Workspace key={view.project.id} initial={view.project} onLibrary={() => setView({ kind: 'library' })} />}
    </>
  )
}
