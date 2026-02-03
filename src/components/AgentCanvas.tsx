import { useState, useEffect, useRef } from 'react';
import AgentCard from './AgentCard';
import ContainerCard from './ContainerCard';
import type { Project, ContainerState, AgentStatus } from '../types/project';

interface AgentCanvasProps {
  projectId: string | null;
  project: Project | null;
  onProjectUpdate: (project: Project) => void;
}

const AgentCanvas = ({ projectId, project, onProjectUpdate }: AgentCanvasProps) => {
  const [isInitiating, setIsInitiating] = useState(false);
  const [activeTab, setActiveTab] = useState<'agents' | 'containers'>('agents');
  const [containers, setContainers] = useState<ContainerState[]>([]);
  const [projectStatus, setProjectStatus] = useState<'idle' | 'running' | 'completed'>('idle');
  const eventSourceRef = useRef<EventSource | null>(null);

  // Initialize containers when project changes
  useEffect(() => {
    if (project?.agents) {
      setContainers(
        project.agents.map((agent) => ({
          name: agent.name,
          role: agent.role,
          status: 'pending' as AgentStatus,
          output: [],
          cpu: 0,
          cpuFormatted: '0%',
          memoryPercent: 0,
          memoryUsed: '0 MB',
          memoryFormatted: '0 MB / 0 MB',
          networkRx: '0 B',
          networkTx: '0 B',
        }))
      );
    }
  }, [project?.agents]);

  // Cleanup SSE on unmount
  useEffect(() => {
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    };
  }, []);

  const handleConfirm = () => {
    if (!projectId || !project || isInitiating) return;

    setIsInitiating(true);
    setProjectStatus('running');
    setActiveTab('containers');

    // Connect to SSE stream
    const eventSource = new EventSource(`http://localhost:3000/projects/${projectId}/run`);
    eventSourceRef.current = eventSource;

    eventSource.addEventListener('project_started', (e) => {
      const data = JSON.parse(e.data);
      console.log('Project started:', data.projectName);
    });

    eventSource.addEventListener('agent_starting', (e) => {
      const data = JSON.parse(e.data);
      console.log(`Starting agent ${data.agentIndex}/${data.totalAgents}: ${data.agentName}`);
      
      setContainers((prev) =>
        prev.map((container) =>
          container.name === data.agentName
            ? { ...container, status: 'running' }
            : container
        )
      );
    });

    // Real-time stats updates
    eventSource.addEventListener('agent_stats', (e) => {
      const stats = JSON.parse(e.data);
      console.log(`[${stats.agentName}] CPU: ${stats.cpu.formatted}, Memory: ${stats.memory.formatted}`);
      
      setContainers((prev) =>
        prev.map((container) =>
          container.name === stats.agentName
            ? { 
                ...container, 
                cpu: stats.cpu.percent,
                cpuFormatted: stats.cpu.formatted,
                memoryPercent: stats.memory.percent,
                memoryUsed: stats.memory.used,
                memoryFormatted: stats.memory.formatted,
                networkRx: stats.network?.rx || '0 B',
                networkTx: stats.network?.tx || '0 B',
              }
            : container
        )
      );
    });

    eventSource.addEventListener('agent_output', (e) => {
      const data = JSON.parse(e.data);
      
      setContainers((prev) =>
        prev.map((container) =>
          container.name === data.agentName
            ? { 
                ...container, 
                output: [...container.output, data.content],
              }
            : container
        )
      );
    });

    eventSource.addEventListener('agent_completed', (e) => {
      const data = JSON.parse(e.data);
      console.log(`Agent ${data.agentName} completed`);
      
      setContainers((prev) =>
        prev.map((container) =>
          container.name === data.agentName
            ? { 
                ...container, 
                status: 'completed', 
                cpu: 0, 
                cpuFormatted: '0%',
                memoryPercent: 0,
                memoryUsed: '0 MB',
                memoryFormatted: '0 MB',
              }
            : container
        )
      );
    });

    eventSource.addEventListener('project_completed', (e) => {
      const data = JSON.parse(e.data);
      console.log('Project completed!', data);
      setProjectStatus('completed');
      setIsInitiating(false);
      eventSource.close();
      eventSourceRef.current = null;
    });

    eventSource.onerror = (e) => {
      console.error('SSE error', e);
      setIsInitiating(false);
      eventSource.close();
      eventSourceRef.current = null;
    };
  };

  if (!project) {
    return (
      <div className='w-full min-h-screen bg-neutral-50 p-8 flex items-center justify-center'>
        <p className='text-neutral-400 text-sm'>Enter a project description to get started</p>
      </div>
    );
  }

  const isCreated = project.status === 'created' && projectStatus === 'idle';
  const isRunning = projectStatus === 'running' || projectStatus === 'completed';

  return (
    <div className='w-full min-h-screen bg-neutral-50 p-8'>
      {/* Project Header */}
      <div className='max-w-6xl mx-auto mb-6'>
        <div className='flex items-center justify-between'>
          <div>
            <div className='flex items-center gap-3 mb-2'>
              <h1 className='text-xl font-medium text-neutral-900'>{project.projectName}</h1>
              <span className={`px-2 py-0.5 text-[10px] uppercase tracking-wide rounded-full ${
                projectStatus === 'running'
                  ? 'bg-blue-100 text-blue-700'
                  : projectStatus === 'completed'
                  ? 'bg-emerald-100 text-emerald-700' 
                  : 'bg-neutral-200 text-neutral-600'
              }`}>
                {projectStatus === 'idle' ? project.status : projectStatus}
              </span>
            </div>
            <p className='text-sm text-neutral-500 leading-relaxed max-w-3xl'>{project.projectSummary}</p>
          </div>
          
          {isCreated && (
            <button
              onClick={handleConfirm}
              disabled={isInitiating}
              className='px-6 py-2.5 text-sm font-medium text-white bg-neutral-900 rounded-lg hover:bg-neutral-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0'
            >
              {isInitiating ? 'Initiating...' : 'Confirm & Start'}
            </button>
          )}
        </div>
      </div>

      {/* Confirmation Notice */}
      {isCreated && (
        <div className='max-w-6xl mx-auto mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg'>
          <p className='text-sm text-amber-800'>
            Review the agents and tasks below. Click <strong>Confirm & Start</strong> to create containers and begin execution.
          </p>
        </div>
      )}

      {/* Tabs */}
      {isRunning && (
        <div className='max-w-6xl mx-auto mb-6'>
          <div className='flex gap-1 p-1 bg-neutral-100 rounded-lg w-fit'>
            <button
              onClick={() => setActiveTab('agents')}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                activeTab === 'agents'
                  ? 'bg-white text-neutral-900 shadow-sm'
                  : 'text-neutral-500 hover:text-neutral-700'
              }`}
            >
              Agents
            </button>
            <button
              onClick={() => setActiveTab('containers')}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                activeTab === 'containers'
                  ? 'bg-white text-neutral-900 shadow-sm'
                  : 'text-neutral-500 hover:text-neutral-700'
              }`}
            >
              Containers
            </button>
          </div>
        </div>
      )}

      {/* Agents Tab */}
      {(activeTab === 'agents' || !isRunning) && (
        <>
          <div className='max-w-6xl mx-auto'>
            <div className='flex items-center justify-between mb-4'>
              <h2 className='text-sm font-medium text-neutral-700'>Agents ({project.agents.length})</h2>
              <p className='text-xs text-neutral-400'>Execution order shown by numbers</p>
            </div>
            <div className='grid grid-cols-3 gap-5'>
              {project.agents.map((agent) => {
                const orderIndex = project.executionOrder.indexOf(agent.name);
                return (
                  <AgentCard
                    key={agent.name}
                    name={agent.name}
                    role={agent.role}
                    description={agent.description}
                    tasks={agent.tasks}
                    orderIndex={orderIndex >= 0 ? orderIndex : undefined}
                  />
                );
              })}
            </div>
          </div>

          {/* Reasoning */}
          <div className='max-w-6xl mx-auto mt-8 p-5 bg-white rounded-xl border border-neutral-200'>
            <span className='text-[10px] text-neutral-400 uppercase tracking-wide block mb-2'>Team Reasoning</span>
            <p className='text-sm text-neutral-600 leading-relaxed'>{project.reasoning}</p>
          </div>
        </>
      )}

      {/* Containers Tab */}
      {activeTab === 'containers' && isRunning && (
        <div className='max-w-6xl mx-auto'>
          <div className='flex items-center justify-between mb-4'>
            <h2 className='text-sm font-medium text-neutral-700'>Containers ({containers.length})</h2>
            <div className='flex items-center gap-4'>
              <div className='flex items-center gap-2 text-xs text-neutral-400'>
                <span className='w-2 h-2 rounded-full bg-emerald-400'></span>
                <span>Completed: {containers.filter(c => c.status === 'completed').length}</span>
              </div>
              <div className='flex items-center gap-2 text-xs text-neutral-400'>
                <span className='w-2 h-2 rounded-full bg-blue-400'></span>
                <span>Running: {containers.filter(c => c.status === 'running').length}</span>
              </div>
              <div className='flex items-center gap-2 text-xs text-neutral-400'>
                <span className='w-2 h-2 rounded-full bg-neutral-300'></span>
                <span>Pending: {containers.filter(c => c.status === 'pending').length}</span>
              </div>
            </div>
          </div>
          <div className='grid grid-cols-3 gap-5'>
            {containers.map((container) => (
              <ContainerCard
                key={container.name}
                name={container.name}
                role={container.role}
                status={container.status}
                cpu={container.cpu}
                cpuFormatted={container.cpuFormatted}
                memoryPercent={container.memoryPercent}
                memoryUsed={container.memoryUsed}
                networkRx={container.networkRx}
                networkTx={container.networkTx}
                outputCount={container.output.length}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AgentCanvas;
