import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface FilterItem {
  id: string;
  label: string;
  children?: FilterItem[];
}

const filterData: FilterItem[] = [
  {
    id: "mission-a",
    label: "Mission A",
    children: [
      { id: "sat-a1", label: "SAT-A1" },
      { id: "sat-a2", label: "SAT-A2" },
    ],
  },
  {
    id: "mission-b",
    label: "Mission B",
    children: [
      { id: "sat-b1", label: "SAT-B1" },
      { id: "sat-b3", label: "SAT-B3" },
    ],
  },
];

interface FiltersPanelProps {
  isOpen: boolean;
  onToggle: () => void;
}

export function FiltersPanel({
  isOpen,
  onToggle,
}: FiltersPanelProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedItems, setSelectedItems] = useState<
    Set<string>
  >(
    new Set([
      "mission-a",
      "sat-a1",
      "sat-a2",
      "mission-b",
      "sat-b1",
      "sat-b3",
    ]),
  );
  const [selectAll, setSelectAll] = useState(true);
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
      const edgeThreshold = 50; // pixels from left edge
      const isNearEdge = e.clientX < edgeThreshold;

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

  const handleToggle = (
    id: string,
    hasChildren: boolean,
    children?: FilterItem[],
  ) => {
    const newSelected = new Set(selectedItems);

    if (newSelected.has(id)) {
      newSelected.delete(id);
      if (hasChildren && children) {
        children.forEach((child) =>
          newSelected.delete(child.id),
        );
      }
    } else {
      newSelected.add(id);
      if (hasChildren && children) {
        children.forEach((child) => newSelected.add(child.id));
      }
    }

    setSelectedItems(newSelected);
  };

  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedItems(new Set());
      setSelectAll(false);
    } else {
      const allIds = new Set<string>();
      filterData.forEach((item) => {
        allIds.add(item.id);
        item.children?.forEach((child) => allIds.add(child.id));
      });
      setSelectedItems(allIds);
      setSelectAll(true);
    }
  };

  return (
    <>
      {/* Toggle button when panel is closed */}
      {!isOpen && showToggleButton && (
        <button
          onClick={handleToggleClick}
          style={{ top: `${buttonY}px` }}
          className="fixed left-0 -translate-y-1/2 z-20 bg-[#172635] border border-[#2d506d] border-l-0 rounded-r-lg p-2 hover:bg-[#1a2f42] transition-all"
          aria-label="Open filters"
        >
          <ChevronRight className="w-5 h-5 text-white" />
        </button>
      )}

      {/* Filters panel */}
      <div
        className={`bg-[#172635] border-r border-[#2d506d] flex flex-col h-full transition-all duration-300 ${
          isOpen ? "w-64" : "w-0 overflow-hidden"
        }`}
      >
        <div className="p-4 border-b border-[#2d506d] flex items-center justify-between">
          <h2 className="text-white font-medium">Filters</h2>
          <button
            onClick={onToggle}
            className="text-gray-400 hover:text-white transition-colors p-1 hover:bg-[#1a2f42] rounded"
            aria-label="Close filters"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        </div>

        <div className="px-4 pt-3 pb-4 border-b border-[#2d506d]">
          <input
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-3 py-2 bg-[#0d1e2e] border border-[#2d506d] rounded text-white text-sm focus:outline-none focus:border-[#4dacff] placeholder-gray-500"
          />
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <div className="space-y-2">
            {filterData.map((mission) => (
              <div key={mission.id} className="space-y-1">
                <div className="flex items-center space-x-2 py-1">
                  <input
                    type="checkbox"
                    checked={selectedItems.has(mission.id)}
                    onChange={() =>
                      handleToggle(
                        mission.id,
                        true,
                        mission.children,
                      )
                    }
                    className="w-4 h-4 rounded border-[#2d506d] bg-[#0d1e2e] checked:bg-[#4dacff] checked:border-[#4dacff] cursor-pointer"
                  />
                  <span
                    className="text-white text-sm font-medium cursor-pointer"
                    onClick={() =>
                      handleToggle(
                        mission.id,
                        true,
                        mission.children,
                      )
                    }
                  >
                    {mission.label}
                  </span>
                </div>

                {mission.children && (
                  <div className="ml-6 space-y-1">
                    {mission.children.map((child) => (
                      <div
                        key={child.id}
                        className="flex items-center space-x-2 py-1"
                      >
                        <input
                          type="checkbox"
                          checked={selectedItems.has(child.id)}
                          onChange={() =>
                            handleToggle(child.id, false)
                          }
                          className="w-4 h-4 rounded border-[#2d506d] bg-[#0d1e2e] checked:bg-[#4dacff] checked:border-[#4dacff] cursor-pointer"
                        />
                        <span
                          className="text-gray-300 text-sm cursor-pointer"
                          onClick={() =>
                            handleToggle(child.id, false)
                          }
                        >
                          {child.label}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="p-4 border-t border-[#2d506d] space-y-2">
          <div className="flex items-center space-x-4 text-sm">
            <button
              onClick={handleSelectAll}
              className="text-[#4dacff] hover:text-[#6dbeff] transition-colors"
            >
              Select All
            </button>
            <span className="text-gray-600">|</span>
            <button
              onClick={() => {
                setSelectedItems(new Set());
                setSelectAll(false);
              }}
              className="text-[#4dacff] hover:text-[#6dbeff] transition-colors"
            >
              Deselect All
            </button>
          </div>
        </div>
      </div>
    </>
  );
}