import { useState } from 'react';

interface AgentCardProps {
  name: string;
  role: string;
  description: string;
  tasks: string[];
  orderIndex?: number;
}

const AgentCard = ({ name, role, description, tasks, orderIndex }: AgentCardProps) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className='border border-neutral-200 rounded-xl p-5 bg-white hover:border-neutral-300 transition-all duration-200'>
      {/* Header */}
      <div className='flex items-start justify-between mb-4'>
        <div className='flex-1'>
          <div className='flex items-center gap-2 mb-1'>
            {orderIndex !== undefined && (
              <span className='w-5 h-5 rounded-full bg-neutral-900 text-white text-[10px] flex items-center justify-center font-medium'>
                {orderIndex + 1}
              </span>
            )}
            <h3 className='font-medium text-neutral-900 tracking-tight'>{name.replace(/_/g, ' ')}</h3>
          </div>
          <p className='text-xs text-neutral-400'>{role}</p>
        </div>
      </div>

      {/* Description */}
      <div className='mb-4'>
        <p className='text-sm text-neutral-600 leading-relaxed'>
          {isExpanded ? description : `${description.slice(0, 120)}...`}
        </p>
        {description.length > 120 && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className='text-xs text-neutral-400 hover:text-neutral-600 mt-1'
          >
            {isExpanded ? 'Show less' : 'Show more'}
          </button>
        )}
      </div>

      {/* Tasks */}
      <div>
        <span className='text-[10px] text-neutral-400 uppercase tracking-wide block mb-2'>Tasks ({tasks.length})</span>
        <ul className='space-y-2'>
          {tasks.map((task, index) => (
            <li key={index} className='flex items-start gap-2 text-sm text-neutral-700'>
              <span className='w-1 h-1 rounded-full bg-neutral-400 mt-2 flex-shrink-0' />
              <span className='leading-relaxed'>{task}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default AgentCard;
