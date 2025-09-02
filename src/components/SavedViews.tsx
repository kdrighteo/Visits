'use client';

import { subDays } from 'date-fns';

interface SavedViewsProps {
  onViewSelect: (view: string) => void;
  activeView: string | null;
  setActiveView: (view: string | null) => void;
  setDateRange: (range: [Date | null, Date | null]) => void;
  setShowActiveOnly: (show: boolean) => void;
  setFilteredRecords: (records: any[]) => void;
  records: any[];
  setCurrentPage: (page: number) => void;
}

const SavedViews = ({
  onViewSelect,
  activeView,
  setActiveView,
  setDateRange,
  setShowActiveOnly,
  setFilteredRecords,
  records,
  setCurrentPage
}: SavedViewsProps) => {
  const views = [
    { id: 'today', name: "Today's Active", filter: 'today' },
    { id: 'week', name: 'This Week', filter: 'week' },
    { id: 'month', name: 'This Month', filter: 'month' },
    { id: 'firstTime', name: 'First-time Visitors', filter: 'firstTime' },
    { id: 'appointments', name: 'Appointments', filter: 'appointments' }
  ];

  const handleViewSelect = (view: typeof views[0]) => {
    setActiveView(view.id);
    onViewSelect(view.filter);
  };

  return (
    <div className="mt-4 flex flex-wrap gap-2">
      <span className="text-sm font-medium text-gray-700 mr-2">Saved Views:</span>
      {views.map((view) => (
        <button
          key={view.id}
          onClick={() => handleViewSelect(view)}
          className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${
            activeView === view.id
              ? 'bg-brand-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          {view.name}
        </button>
      ))}
    </div>
  );
};

export default SavedViews;
