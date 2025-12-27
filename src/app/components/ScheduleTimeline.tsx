import { useState, useMemo } from 'react';

interface TimelineEvent {
  id: string;
  label: string;
  startTime: number;
  endTime: number;
  color: string;
  satellite?: string;
}

const timelineEvents: TimelineEvent[] = [
  { id: '1', label: 'DOWNLINK', startTime: 6.5, endTime: 7.75, color: '#4dacff', satellite: 'SAT-A1' },
  { id: '2', label: 'UPLINK', startTime: 6.2, endTime: 6.4, color: '#28a745', satellite: 'SAT-A2' },
  { id: '3', label: 'PASSTHROUGH', startTime: 7.0, endTime: 7.3, color: '#ff6b35', satellite: 'SAT-B1' },
  { id: '4', label: 'DOWNLINK', startTime: 6.75, endTime: 7.5, color: '#4dacff', satellite: 'SAT-B2' },
  { id: '5', label: 'UPLINK', startTime: 7.25, endTime: 7.45, color: '#28a745', satellite: 'SAT-B2' },
  { id: '6', label: 'DOWNLINK', startTime: 6.1, endTime: 6.9, color: '#4dacff', satellite: 'SAT-B2' },
  { id: '7', label: 'PASSTHROUGH', startTime: 7.5, endTime: 7.9, color: '#ff6b35', satellite: 'SAT-B0' },
  { id: '8', label: 'UPLINK', startTime: 6.3, endTime: 6.6, color: '#28a745', satellite: 'SAT-B3' },
  { id: '9', label: 'DOWNLINK', startTime: 7.1, endTime: 8.2, color: '#4dacff', satellite: 'SAT-B3' },
];

interface ScheduleTimelineProps {
  onTaskSelect?: (event: TimelineEvent) => void;
}

interface EventWithLayer extends TimelineEvent {
  layer: number;
}

interface SatelliteRow {
  satellite: string;
  events: EventWithLayer[];
  maxLayers: number;
}

export function ScheduleTimeline({ onTaskSelect }: ScheduleTimelineProps) {
  const [selectedDate, setSelectedDate] = useState('Jan 2, 2026');
  const [selectedEvent, setSelectedEvent] = useState<string | null>('1');

  const timeMarkers = [
    '06:00Z', '06:05Z', '06:15Z', '06:12Z', '07:16Z', '07:30Z', '07:30Z', '07:35Z', '07:55Z', '07:50Z'
  ];

  const handleEventClick = (event: TimelineEvent) => {
    setSelectedEvent(event.id);
    onTaskSelect?.(event);
  };

  const getEventPosition = (startTime: number, endTime: number) => {
    const minTime = 6.0;
    const maxTime = 8.5;
    const totalWidth = 100;
    
    const left = ((startTime - minTime) / (maxTime - minTime)) * totalWidth;
    const width = ((endTime - startTime) / (maxTime - minTime)) * totalWidth;
    
    return { left: `${left}%`, width: `${width}%` };
  };

  // Check if two events overlap
  const eventsOverlap = (event1: TimelineEvent, event2: TimelineEvent): boolean => {
    return event1.startTime < event2.endTime && event2.startTime < event1.endTime;
  };

  // Calculate layers for overlapping events
  const calculateLayers = (events: TimelineEvent[]): EventWithLayer[] => {
    if (events.length === 0) return [];

    // Sort events by start time
    const sortedEvents = [...events].sort((a, b) => a.startTime - b.startTime);
    const eventsWithLayers: EventWithLayer[] = [];
    const layers: TimelineEvent[][] = [];

    sortedEvents.forEach(event => {
      // Find the first layer where this event doesn't overlap with any existing event
      let assignedLayer = -1;
      for (let i = 0; i < layers.length; i++) {
        const hasOverlap = layers[i].some(layerEvent => eventsOverlap(event, layerEvent));
        if (!hasOverlap) {
          assignedLayer = i;
          break;
        }
      }

      // If no suitable layer found, create a new one
      if (assignedLayer === -1) {
        assignedLayer = layers.length;
        layers.push([]);
      }

      layers[assignedLayer].push(event);
      eventsWithLayers.push({ ...event, layer: assignedLayer });
    });

    return eventsWithLayers;
  };

  // Group events by satellite and calculate layers
  const satelliteRows: SatelliteRow[] = useMemo(() => {
    const missions = [
      { name: 'Mission A', satellites: ['SAT-A1', 'SAT-A2'] },
      { name: 'Mission B', satellites: ['SAT-B1', 'SAT-B2', 'SAT-B0', 'SAT-B3'] },
    ];

    const rows: SatelliteRow[] = [];

    missions.forEach(mission => {
      mission.satellites.forEach(satellite => {
        const satelliteEvents = timelineEvents.filter(e => e.satellite === satellite);
        const eventsWithLayers = calculateLayers(satelliteEvents);
        const maxLayers = eventsWithLayers.length > 0 
          ? Math.max(...eventsWithLayers.map(e => e.layer)) + 1 
          : 1;

        rows.push({
          satellite,
          events: eventsWithLayers,
          maxLayers,
        });
      });
    });

    return rows;
  }, []);

  const missions = [
    { name: 'Mission A', satellites: ['SAT-A1', 'SAT-A2'] },
    { name: 'Mission B', satellites: ['SAT-B1', 'SAT-B2', 'SAT-B0', 'SAT-B3'] },
  ];

  const EVENT_HEIGHT = 28; // Height of each event bar in pixels
  const EVENT_SPACING = 4; // Spacing between event layers
  const MIN_ROW_PADDING = 8; // Minimum padding top and bottom

  const getRowHeight = (maxLayers: number) => {
    return maxLayers * EVENT_HEIGHT + (maxLayers - 1) * EVENT_SPACING + MIN_ROW_PADDING * 2;
  };

  return (
    <div className="flex-1 bg-[#0d1e2e] border-r border-[#2d506d] flex flex-col h-full overflow-hidden">
      <div className="p-4 border-b border-[#2d506d] flex items-center justify-between">
        <h2 className="text-white font-medium">Schedule Timeline</h2>
        <select 
          value={selectedDate} 
          onChange={(e) => setSelectedDate(e.target.value)}
          className="px-3 py-1.5 bg-[#172635] border border-[#2d506d] rounded text-white text-sm focus:outline-none focus:border-[#4dacff] cursor-pointer"
        >
          <option value="Jan 2, 2026">Jan 2, 2026</option>
          <option value="Jan 3, 2026">Jan 3, 2026</option>
          <option value="Jan 4, 2026">Jan 4, 2026</option>
        </select>
      </div>

      <div className="flex-1 overflow-auto min-h-0">
        <div className="min-w-[800px] h-full">
          {/* Time header */}
          <div className="flex border-b border-[#2d506d] bg-[#0d1e2e] sticky top-0 z-10">
            <div className="w-32 flex-shrink-0 border-r border-[#2d506d]"></div>
            <div className="flex-1 flex">
              {timeMarkers.map((time, index) => (
                <div
                  key={index}
                  className="flex-1 text-center py-2 text-xs text-gray-400 border-l border-[#2d506d] first:border-l-0"
                >
                  {time}
                </div>
              ))}
            </div>
          </div>

          {/* Timeline rows */}
          <div className="min-h-full">
            {missions.map((mission) => {
              const missionSatellites = satelliteRows.filter(row => 
                mission.satellites.includes(row.satellite)
              );

              return (
                <div key={mission.name}>
                  {/* Mission header */}
                  <div className="flex border-b border-[#2d506d] bg-[#0a1621]">
                    <div className="w-32 flex-shrink-0 px-4 py-2 border-r border-[#2d506d]">
                      <span className="text-white text-sm font-medium">{mission.name}</span>
                    </div>
                    <div className="flex-1 relative">
                      {/* Vertical grid lines */}
                      <div className="absolute inset-0 flex">
                        {timeMarkers.map((_, index) => (
                          <div
                            key={index}
                            className="flex-1 border-l border-[#2d506d]/30 first:border-l-0"
                          ></div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Satellite rows */}
                  {missionSatellites.map((row) => {
                    const rowHeight = getRowHeight(row.maxLayers);

                    return (
                      <div 
                        key={row.satellite} 
                        className="flex border-b border-[#2d506d] bg-[#0d1e2e]"
                        style={{ height: `${rowHeight}px` }}
                      >
                        {/* Satellite label - centered vertically */}
                        <div 
                          className="w-32 flex-shrink-0 px-4 flex items-center border-r border-[#2d506d]"
                          style={{ height: `${rowHeight}px` }}
                        >
                          <span className="text-white text-sm">{row.satellite}</span>
                        </div>

                        {/* Timeline area with grid and events */}
                        <div className="flex-1 relative">
                          {/* Vertical grid lines */}
                          <div className="absolute inset-0 flex pointer-events-none">
                            {timeMarkers.map((_, index) => (
                              <div
                                key={index}
                                className="flex-1 border-l border-[#2d506d]/30 first:border-l-0"
                              ></div>
                            ))}
                          </div>

                          {/* Events */}
                          {row.events.map((event) => {
                            const position = getEventPosition(event.startTime, event.endTime);
                            const topOffset = MIN_ROW_PADDING + event.layer * (EVENT_HEIGHT + EVENT_SPACING);

                            return (
                              <div
                                key={event.id}
                                onClick={() => handleEventClick(event)}
                                style={{
                                  left: position.left,
                                  width: position.width,
                                  top: `${topOffset}px`,
                                  height: `${EVENT_HEIGHT}px`,
                                }}
                                className={`absolute rounded flex items-center justify-center px-2 cursor-pointer transition-all z-10 ${
                                  selectedEvent === event.id 
                                    ? 'ring-2 ring-[#4dacff] ring-offset-1 ring-offset-[#0d1e2e]' 
                                    : ''
                                }`}
                                title={event.label}
                              >
                                <div
                                  className="absolute inset-0 rounded"
                                  style={{ backgroundColor: event.color }}
                                ></div>
                                <span className="relative text-white text-xs whitespace-nowrap overflow-hidden text-ellipsis">
                                  {event.label}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Timeline scrubber */}
      <div className="border-t border-[#2d506d] p-4 flex-shrink-0 bg-[#0a1621]">
        <div className="flex items-center space-x-2 text-xs text-gray-400">
          <span>06:00Z</span>
          <button className="text-[#4dacff] hover:text-[#6dbeff] transition-colors">◄</button>
          <div className="flex-1 relative h-1 bg-[#2d506d] rounded">
            <div className="absolute left-[10%] right-[40%] h-full bg-[#4dacff] rounded"></div>
          </div>
          <button className="text-[#4dacff] hover:text-[#6dbeff] transition-colors">►</button>
          <span>08:30Z</span>
        </div>
        <div className="flex justify-between mt-1 text-xs text-gray-500">
          <span>06:30Z</span>
          <span>07:30Z</span>
          <span>07:30Z</span>
        </div>
      </div>
    </div>
  );
}
