export type Agent = {
  name: string;
  role: string;
  description: string;
  systemPrompt: string;
  tasks: string[];
};

export type Project = {
  id: string;
  description: string;
  status: string;
  createdAt: string;
  projectName: string;
  projectSummary: string;
  agents: Agent[];
  executionOrder: string[];
  reasoning: string;
};

export type ProjectResponse = {
  success: boolean;
  projectId: string;
  project: Project;
};

export type AgentStatus = 'pending' | 'running' | 'completed' | 'error';

export type ContainerState = {
  name: string;
  role: string;
  status: AgentStatus;
  output: string[];
  cpu: number;
  cpuFormatted: string;
  memoryPercent: number;
  memoryUsed: string;
  memoryFormatted: string;
  networkRx: string;
  networkTx: string;
};
