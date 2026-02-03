import { useState } from 'react';
import type { Project, ProjectResponse } from '../types/project';

interface ProjectInputProps {
  onSubmit: (projectId: string, project: Project) => void;
}

const ProjectInput = ({ onSubmit }: ProjectInputProps) => {
  const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || isLoading) return;

    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:3000/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ description: description.trim() }),
      });

      if (!response.ok) {
        throw new Error('Failed to create project');
      }

      const data: ProjectResponse = await response.json();
      
      if (data.success && data.project) {
        onSubmit(data.projectId, data.project);
        setDescription('');
      }
    } catch (error) {
      console.error('Error creating project:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className='flex items-center gap-3'>
      <input
        type='text'
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder='What are you building?'
        className='flex-1 px-4 py-2 text-sm bg-neutral-50 border border-neutral-200 rounded-lg outline-none focus:border-neutral-400 transition-colors placeholder:text-neutral-400'
      />
      <button
        type='submit'
        disabled={isLoading}
        className='px-4 py-2 text-sm font-medium text-white bg-neutral-900 rounded-lg hover:bg-neutral-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
      >
        {isLoading ? 'Creating...' : 'Submit'}
      </button>
    </form>
  );
};

export default ProjectInput;
