import { useState } from 'react';
import { FiltersPanel } from './components/FiltersPanel';
import { ScheduleTimeline } from './components/ScheduleTimeline';
import { TaskDetails } from './components/TaskDetails';

export default function App() {
  const [isTaskPanelOpen, setIsTaskPanelOpen] = useState(true);
  const [isFiltersPanelOpen, setIsFiltersPanelOpen] = useState(true);
  const [selectedTask, setSelectedTask] = useState<any>({
    id: '1',
    label: 'DOWNLINK',
    startTime: 6.5,
    endTime: 7.75,
    color: '#4dacff',
    satellite: 'SAT-A1'
  });

  const handleTaskSelect = (task: any) => {
    setSelectedTask(task);
    setIsTaskPanelOpen(true);
  };

  return (
    <div 
      className="h-screen w-screen flex overflow-hidden relative"
      style={{
        backgroundColor: '#0b0f17',
      }}
    >
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm"></div>
      
      {/* Main content */}
      <div className="relative z-10 w-full h-full flex">
        <FiltersPanel 
          isOpen={isFiltersPanelOpen}
          onToggle={() => setIsFiltersPanelOpen(!isFiltersPanelOpen)}
        />
        <ScheduleTimeline onTaskSelect={handleTaskSelect} />
        <TaskDetails 
          isOpen={isTaskPanelOpen}
          onToggle={() => setIsTaskPanelOpen(!isTaskPanelOpen)}
          task={selectedTask}
        />
      </div>
    </div>
  );
}
