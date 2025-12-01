import React, { useState, useEffect } from 'react';
import { XMarkIcon, PlusIcon, TrashIcon, FunnelIcon } from '@heroicons/react/24/outline';
import FilterRowComponent from './FilterRowComponent';

const FilterDialog = ({
  isOpen,
  onClose,
  availableMembers = [],
  filters: currentFilters = [],
  onFiltersChange
}) => {
  const [filters, setFilters] = useState(currentFilters.length > 0 ? currentFilters : [createEmptyFilter()]);

  // Sync with incoming filters when dialog opens
  useEffect(() => {
    if (isOpen) {
      setFilters(currentFilters.length > 0 ? currentFilters : [createEmptyFilter()]);
    }
  }, [isOpen, currentFilters]);

  // Create empty filter object
  function createEmptyFilter() {
    return {
      id: Date.now() + Math.random(),
      member: '',
      operator: 'equals',
      values: []
    };
  }

  // Add new filter row
  const addFilter = () => {
    setFilters([...filters, createEmptyFilter()]);
  };

  // Remove filter row
  const removeFilter = (filterId) => {
    if (filters.length > 1) {
      setFilters(filters.filter(f => f.id !== filterId));
    }
  };

  // Update filter row
  const updateFilter = (filterId, updatedFilter) => {
    setFilters(filters.map(f => f.id === filterId ? { ...updatedFilter, id: filterId } : f));
  };

  // Apply filters
  const handleApply = () => {
    // Filter out empty filters (no member selected)
    const validFilters = filters.filter(f => f.member && f.member.trim() !== '');
    onFiltersChange(validFilters);
    onClose();
  };

  // Clear all filters
  const handleClear = () => {
    setFilters([createEmptyFilter()]);
  };

  // Reset to original filters
  const handleReset = () => {
    setFilters(currentFilters.length > 0 ? currentFilters : [createEmptyFilter()]);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <FunnelIcon className="h-4 w-4 text-blue-600" />
            <h2 className="text-lg font-semibold text-gray-900">Advanced Filters</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="space-y-3">
            {/* Filter Instructions */}
            <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
              <h3 className="text-xs font-medium text-blue-900 mb-1">How to use:</h3>
              <ul className="text-xs text-blue-800 space-y-0.5">
                <li>• Select member → Choose operator → Enter values (press Enter)</li>
                <li>• Add multiple filters using "Add Filter" button</li>
              </ul>
            </div>

            {/* Filter Rows */}
            <div className="space-y-2">
              {filters.map((filter, index) => (
                <div key={filter.id} className="flex items-start gap-2">
                  {/* Filter Number */}
                  <div className="flex-shrink-0 w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center text-xs font-medium text-gray-600 mt-1">
                    {index + 1}
                  </div>
                  
                  {/* Filter Component */}
                  <div className="flex-1">
                    <FilterRowComponent
                      filter={filter}
                      availableMembers={availableMembers}
                      onChange={(updatedFilter) => updateFilter(filter.id, updatedFilter)}
                    />
                  </div>
                  
                  {/* Remove Button */}
                  <button
                    onClick={() => removeFilter(filter.id)}
                    disabled={filters.length === 1}
                    className="flex-shrink-0 mt-1 p-1.5 text-red-500 hover:text-red-700 disabled:text-gray-300 disabled:cursor-not-allowed"
                    title="Remove filter"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Add Filter Button */}
            <button
              onClick={addFilter}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-blue-600 border border-blue-200 rounded-md hover:bg-blue-50 transition-colors"
            >
              <PlusIcon className="h-3.5 w-3.5" />
              Add Filter
            </button>

            {/* Filter Summary */}
            {filters.some(f => f.member) && (
              <div className="bg-gray-50 border border-gray-200 rounded-md p-3">
                <h4 className="text-xs font-medium text-gray-900 mb-1.5">Filter Summary:</h4>
                <div className="space-y-0.5">
                  {filters.filter(f => f.member).map((filter, index) => (
                    <div key={filter.id} className="text-xs text-gray-600">
                      <span className="font-medium">{filter.member}</span>
                      <span className="mx-1">{filter.operator}</span>
                      <span>[{filter.values.join(', ')}]</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200">
          <div className="flex gap-2">
            <button
              onClick={handleClear}
              className="px-3 py-1.5 text-sm text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Clear All
            </button>
            <button
              onClick={handleReset}
              className="px-3 py-1.5 text-sm text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Reset
            </button>
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-3 py-1.5 text-sm text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handleApply}
              className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Apply Filters
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FilterDialog;