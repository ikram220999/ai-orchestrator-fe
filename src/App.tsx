import { useState } from 'react'
import './App.css'
import AgentCanvas from './components/AgentCanvas'
import ProjectInput from './components/ProjectInput'
import type { Project } from './types/project'

function App() {
  const [projectId, setProjectId] = useState<string | null>(null);
  const [project, setProject] = useState<Project | null>(null);

  const handleProjectSubmit = (id: string, newProject: Project) => {
    setProjectId(id);
    setProject(newProject);
  };

  return (
    <div className="app">
      <header className="px-8 py-5 border-b border-neutral-200 bg-white">
        <div className="flex items-center justify-between gap-8">
          <h1 className="text-sm font-medium text-neutral-900 tracking-tight whitespace-nowrap">AI Agent Orchestrator</h1>
          <div className="flex-1 max-w-xl">
            <ProjectInput onSubmit={handleProjectSubmit} />
          </div>
        </div>
      </header>
      <main className="flex-1 overflow-auto">
        <AgentCanvas projectId={projectId} project={project} onProjectUpdate={setProject} />
      </main>
    </div>
  )
}

export default App
