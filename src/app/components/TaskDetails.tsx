import { ChevronRight, ChevronLeft } from "lucide-react";
import { useState, useEffect } from "react";

interface Task {
  id: string;
  label: string;
  startTime: number;
  endTime: number;
  color: string;
  satellite?: string;
}

interface TaskDetailsProps {
  isOpen: boolean;
  onToggle: () => void;
  task?: Task;
}

export function TaskDetails({
  isOpen,
  onToggle,
  task,
}: TaskDetailsProps) {
  const [showToggleButton, setShowToggleButton] =
    useState(false);
  const [buttonY, setButtonY] = useState(0);
  const [hoverTimer, setHoverTimer] =
    useState<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isOpen) {
      // Clear any existing state when panel is open
      setShowToggleButton(false);
      if (hoverTimer) {
        clearTimeout(hoverTimer);
        setHoverTimer(null);
      }
      return;
    }

    const handleMouseMove = (e: MouseEvent) => {
      const edgeThreshold = 50; // pixels from right edge
      const isNearEdge =
        window.innerWidth - e.clientX < edgeThreshold;

      if (isNearEdge) {
        setButtonY(e.clientY);

        // Start timer if not already running
        if (!hoverTimer) {
          const timer = setTimeout(() => {
            setShowToggleButton(true);
          }, 1500);
          setHoverTimer(timer);
        }
      } else {
        // Clear timer and hide button when moving away from edge
        if (hoverTimer) {
          clearTimeout(hoverTimer);
          setHoverTimer(null);
        }
        setShowToggleButton(false);
      }
    };

    window.addEventListener("mousemove", handleMouseMove);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      if (hoverTimer) {
        clearTimeout(hoverTimer);
      }
    };
  }, [isOpen, hoverTimer]);

  const handleToggleClick = () => {
    setShowToggleButton(false);
    if (hoverTimer) {
      clearTimeout(hoverTimer);
      setHoverTimer(null);
    }
    onToggle();
  };

  // Format time from decimal hours to time string
  const formatTime = (decimalHour: number) => {
    const hours = Math.floor(decimalHour);
    const minutes = Math.floor((decimalHour - hours) * 60);
    return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}Z`;
  };

  // Mock data based on task type
  const getTaskDetails = () => {
    if (!task) return null;

    const baseDetails = {
      type: task.label,
      satellite: task.satellite || "Unknown",
      date: "Jan 2, 2026",
      time: `${formatTime(task.startTime)} - ${formatTime(task.endTime)}`,
      priority:
        task.label === "DOWNLINK"
          ? "High"
          : task.label === "UPLINK"
            ? "Medium"
            : "Low",
      status: "Scheduled",
      station:
        task.label === "DOWNLINK"
          ? "MHS"
          : task.label === "UPLINK"
            ? "KSC"
            : "WGS",
      band:
        task.label === "DOWNLINK" || task.label === "UPLINK"
          ? "S"
          : "Ka",
      volume:
        task.label === "DOWNLINK"
          ? "52 GB"
          : task.label === "UPLINK"
            ? "12 GB"
            : "N/A",
    };

    return baseDetails;
  };

  const details = getTaskDetails();

  return (
    <>
      {/* Toggle button when panel is closed */}
      {!isOpen && showToggleButton && (
        <button
          onClick={handleToggleClick}
          style={{ top: `${buttonY}px` }}
          className="fixed right-0 -translate-y-1/2 z-20 bg-[#172635] border border-[#2d506d] border-r-0 rounded-l-lg p-2 hover:bg-[#1a2f42] transition-all"
          aria-label="Open task details"
        >
          <ChevronLeft className="w-5 h-5 text-white" />
        </button>
      )}

      {/* Task details panel */}
      <div
        className={`bg-[#172635] flex flex-col h-full border-l border-[#2d506d] transition-all duration-300 ${
          isOpen ? "w-80" : "w-0 overflow-hidden"
        }`}
      >
        <div className="p-4 border-b border-[#2d506d] flex items-center justify-between">
          <h2 className="text-white font-medium">
            Task Details
          </h2>
          <button
            onClick={onToggle}
            className="text-gray-400 hover:text-white transition-colors p-1 hover:bg-[#1a2f42] rounded"
            aria-label="Close task details"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {details && (
          <>
            <div className="flex-1 p-4 space-y-4 overflow-y-auto">
              <div>
                <h3 className="text-white mb-4">
                  {details.satellite}: {details.type}
                </h3>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-400 text-sm">
                    Type:
                  </span>
                  <span className="text-white text-sm">
                    {details.type}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-400 text-sm">
                    Satellite:
                  </span>
                  <span className="text-white text-sm">
                    {details.satellite}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-400 text-sm">
                    Date:
                  </span>
                  <span className="text-white text-sm">
                    {details.date}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-400 text-sm">
                    Time:
                  </span>
                  <span className="text-white text-sm">
                    {details.time}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-400 text-sm">
                    Priority:
                  </span>
                  <span className="text-white text-sm">
                    {details.priority}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-400 text-sm">
                    Status:
                  </span>
                  <span className="text-[#4dacff] text-sm">
                    {details.status}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-400 text-sm">
                    Station:
                  </span>
                  <span className="text-white text-sm">
                    {details.station}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-400 text-sm">
                    Band:
                  </span>
                  <span className="text-white text-sm">
                    {details.band}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-400 text-sm">
                    Volume:
                  </span>
                  <span className="text-white text-sm">
                    {details.volume}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-[#2d506d] space-y-2">
              <button className="w-full px-4 py-2 bg-[#4dacff] hover:bg-[#6dbeff] text-white rounded transition-colors">
                Edit
              </button>
              <button className="w-full px-4 py-2 border border-[#2d506d] text-white hover:bg-[#1a2f42] rounded transition-colors">
                Delete
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
}