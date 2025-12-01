import React, { useState, useEffect } from 'react';
import DatePicker from 'react-datepicker';
import { Calendar, Filter, ChevronDown, ChevronUp } from 'lucide-react';
import { extractFilterOptions } from '../../data/mockData.jsx';
import "react-datepicker/dist/react-datepicker.css";

const Sidebar = ({ headers = [], data = [], onFiltersChange }) => {
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [expandedSections, setExpandedSections] = useState({
    dateRange: true,
  });

  const [filters, setFilters] = useState({});
  const [filterOptions, setFilterOptions] = useState({});

  // Debug logs
  console.log('Sidebar received headers:', headers);
  console.log('Sidebar received data:', data?.length);

  // Initialize filters and filter options based on dynamic headers
  useEffect(() => {
    if (headers && headers.length > 0 && data && data.length > 0) {
      console.log('Initializing sidebar filters...');
      
      // Initialize empty filters for each header
      const initialFilters = {};
      const initialExpandedSections = { dateRange: true };
      const options = {};

      headers.forEach((header, index) => {
        const fieldKey = header.code;
        initialFilters[fieldKey] = [];
        initialExpandedSections[fieldKey] = index < 2; // Expand first 2 sections by default
        
        try {
          const fieldOptions = extractFilterOptions(data, fieldKey);
          console.log(`Options for ${fieldKey}:`, fieldOptions);
          options[fieldKey] = fieldOptions;
        } catch (error) {
          console.error(`Error extracting options for ${fieldKey}:`, error);
          options[fieldKey] = [];
        }
      });

      setFilters(initialFilters);
      setExpandedSections(prev => ({ ...prev, ...initialExpandedSections }));
      setFilterOptions(options);
      
      console.log('Sidebar initialized with filters:', initialFilters);
      console.log('Sidebar initialized with options:', options);
    }
  }, [headers, data]);

  // Notify parent component when filters change
  useEffect(() => {
    if (onFiltersChange) {
      const currentFilters = {
        ...filters,
        startDate,
        endDate
      };
      console.log('Sending filters to parent:', currentFilters);
      onFiltersChange(currentFilters);
    }
  }, [filters, startDate, endDate, onFiltersChange]);

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const handleFilterChange = (filterType, value) => {
    setFilters(prev => {
      const currentValues = prev[filterType] || [];
      const newValues = currentValues.includes(value)
        ? currentValues.filter(item => item !== value)
        : [...currentValues, value];
      
      return {
        ...prev,
        [filterType]: newValues
      };
    });
  };

  const clearAllFilters = () => {
    const clearedFilters = {};
    headers.forEach(header => {
      clearedFilters[header.code] = [];
    });
    setFilters(clearedFilters);
  };

  const FilterSection = ({ header, items, expanded, onToggle }) => {
    const filterType = header.code;
    const currentFilters = filters[filterType] || [];

    if (!items || items.length === 0) {
      return null; // Don't render empty sections
    }

    return (
      <div className="border-b border-gray-200 pb-4">
        <button
          onClick={onToggle}
          className="flex items-center justify-between w-full text-left"
        >
          <h3 className="text-sm font-medium text-gray-900">{header.name}</h3>
          {expanded ? (
            <ChevronUp className="h-4 w-4 text-gray-500" />
          ) : (
            <ChevronDown className="h-4 w-4 text-gray-500" />
          )}
        </button>
        {expanded && (
          <div className="mt-3 space-y-2 max-h-48 overflow-y-auto custom-scrollbar">
            {items.map((item) => (
              <label key={`${filterType}-${item.value}`} className="flex items-center">
                <input
                  type="checkbox"
                  checked={currentFilters.includes(item.value)}
                  onChange={() => handleFilterChange(filterType, item.value)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <span className="ml-2 text-sm text-gray-700 truncate flex-1" title={item.label}>
                  {item.label}
                </span>
                {item.count && (
                  <span className="ml-2 text-xs text-gray-500 flex-shrink-0">({item.count})</span>
                )}
              </label>
            ))}
          </div>
        )}
      </div>
    );
  };

  // Show loading state if no data yet
  if (!headers || headers.length === 0 || !data || data.length === 0) {
    return (
      <div className="w-80 bg-white shadow-lg border-r border-gray-200 flex flex-col">
        {/* Sidebar Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
              <Filter className="h-4 w-4 text-white" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
          </div>
        </div>

        {/* Loading State */}
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-2 text-sm text-gray-500">Loading filters...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-80 bg-white shadow-lg border-r border-gray-200 flex flex-col">
      {/* Sidebar Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
            <Filter className="h-4 w-4 text-white" />
          </div>
          <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
        </div>
      </div>

      {/* Filters Content */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <div className="p-6 space-y-6">
          {/* Date Range Section */}
          <div className="border-b border-gray-200 pb-6">
            <button
              onClick={() => toggleSection('dateRange')}
              className="flex items-center justify-between w-full text-left mb-4"
            >
              <h3 className="text-sm font-medium text-gray-900 flex items-center">
                <Calendar className="h-4 w-4 mr-2" />
                Date Range
              </h3>
              {expandedSections.dateRange ? (
                <ChevronUp className="h-4 w-4 text-gray-500" />
              ) : (
                <ChevronDown className="h-4 w-4 text-gray-500" />
              )}
            </button>
            {expandedSections.dateRange && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Start Date
                  </label>
                  <DatePicker
                    selected={startDate}
                    onChange={(date) => setStartDate(date)}
                    selectsStart
                    startDate={startDate}
                    endDate={endDate}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    End Date
                  </label>
                  <DatePicker
                    selected={endDate}
                    onChange={(date) => setEndDate(date)}
                    selectsEnd
                    startDate={startDate}
                    endDate={endDate}
                    minDate={startDate}
                    className="w-full"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Dynamic Filter Sections based on headers */}
          {headers.map((header) => {
            const options = filterOptions[header.code] || [];
            return (
              <FilterSection
                key={header.code}
                header={header}
                items={options}
                expanded={expandedSections[header.code]}
                onToggle={() => toggleSection(header.code)}
              />
            );
          })}
        </div>
      </div>

      {/* Sidebar Footer */}
      <div className="p-6 border-t border-gray-200">
        <button
          onClick={clearAllFilters}
          className="w-full px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
        >
          Clear All Filters
        </button>
        
        {/* Active Filters Count */}
        {Object.values(filters).some(filterArray => filterArray?.length > 0) && (
          <div className="mt-2 text-xs text-gray-500 text-center">
            {Object.values(filters).reduce((total, filterArray) => total + (filterArray?.length || 0), 0)} filter(s) active
          </div>
        )}
      </div>
    </div>
  );
};

export default Sidebar;