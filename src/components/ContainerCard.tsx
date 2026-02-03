interface ContainerCardProps {
  name: string;
  role: string;
  status: 'pending' | 'running' | 'completed' | 'error';
  cpu: number;
  cpuFormatted: string;
  memoryPercent: number;
  memoryUsed: string;
  networkRx: string;
  networkTx: string;
  outputCount?: number;
}

const ContainerCard = ({ 
  name, 
  role, 
  status, 
  cpu, 
  cpuFormatted,
  memoryPercent, 
  memoryUsed,
  networkRx,
  networkTx,
  outputCount = 0 
}: ContainerCardProps) => {
  const statusConfig = {
    running: { color: 'bg-blue-400', bgColor: 'bg-blue-50', borderColor: 'border-blue-200', label: 'Running' },
    completed: { color: 'bg-emerald-400', bgColor: 'bg-emerald-50', borderColor: 'border-emerald-200', label: 'Completed' },
    pending: { color: 'bg-neutral-300', bgColor: 'bg-white', borderColor: 'border-neutral-200', label: 'Pending' },
    error: { color: 'bg-red-400', bgColor: 'bg-red-50', borderColor: 'border-red-200', label: 'Error' }
  };

  const config = statusConfig[status];

  return (
    <div className={`border rounded-xl p-5 transition-all duration-300 ${config.borderColor} ${config.bgColor}`}>
      {/* Header */}
      <div className='flex items-start justify-between mb-4'>
        <div>
          <h3 className='font-medium text-neutral-900 tracking-tight'>{name.replace(/_/g, ' ')}</h3>
          <p className='text-xs text-neutral-400 mt-0.5'>{role}</p>
        </div>
        <div className='flex items-center gap-1.5'>
          {status === 'running' && (
            <span className={`w-1.5 h-1.5 rounded-full ${config.color} animate-pulse`} />
          )}
          {status !== 'running' && (
            <span className={`w-1.5 h-1.5 rounded-full ${config.color}`} />
          )}
          <span className='text-[10px] text-neutral-500 uppercase tracking-wide'>
            {config.label}
          </span>
        </div>
      </div>

      {/* Output count */}
      {outputCount > 0 && (
        <div className='mb-4 px-3 py-2 bg-neutral-100 rounded-lg'>
          <span className='text-xs text-neutral-500'>
            {outputCount} message{outputCount !== 1 ? 's' : ''} received
          </span>
        </div>
      )}

      {/* Resources */}
      <div className='grid grid-cols-2 gap-4 mb-4'>
        {/* CPU */}
        <div>
          <div className='flex items-baseline justify-between mb-2'>
            <span className='text-[10px] text-neutral-400 uppercase tracking-wide'>CPU</span>
            <div>
              <span className='text-lg font-light text-neutral-900'>{cpu.toFixed(1)}</span>
              <span className='text-xs text-neutral-400 ml-0.5'>%</span>
            </div>
          </div>
          <div className='h-1 bg-neutral-200 rounded-full overflow-hidden'>
            <div 
              className={`h-full rounded-full transition-all duration-500 ${status === 'running' ? 'bg-blue-500' : 'bg-neutral-900'}`}
              style={{ width: `${Math.min(cpu, 100)}%` }}
            />
          </div>
        </div>

        {/* Memory */}
        <div>
          <div className='flex items-baseline justify-between mb-2'>
            <span className='text-[10px] text-neutral-400 uppercase tracking-wide'>MEM</span>
            <div>
              <span className='text-lg font-light text-neutral-900'>{memoryPercent.toFixed(1)}</span>
              <span className='text-xs text-neutral-400 ml-0.5'>%</span>
            </div>
          </div>
          <div className='h-1 bg-neutral-200 rounded-full overflow-hidden'>
            <div 
              className={`h-full rounded-full transition-all duration-500 ${status === 'running' ? 'bg-blue-500' : 'bg-neutral-900'}`}
              style={{ width: `${Math.min(memoryPercent, 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Memory Used & Network */}
      <div className='grid grid-cols-3 gap-2 pt-3 border-t border-neutral-200'>
        <div>
          <span className='text-[10px] text-neutral-400 uppercase tracking-wide block'>Used</span>
          <span className='text-xs font-medium text-neutral-700'>{memoryUsed}</span>
        </div>
        <div>
          <span className='text-[10px] text-neutral-400 uppercase tracking-wide block'>Net RX</span>
          <span className='text-xs font-medium text-neutral-700'>{networkRx}</span>
        </div>
        <div>
          <span className='text-[10px] text-neutral-400 uppercase tracking-wide block'>Net TX</span>
          <span className='text-xs font-medium text-neutral-700'>{networkTx}</span>
        </div>
      </div>
    </div>
  );
};

export default ContainerCard;
