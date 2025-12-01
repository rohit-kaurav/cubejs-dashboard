import React, { useState, useMemo, useEffect } from 'react';
import { ChevronDownIcon, ChevronRightIcon, MagnifyingGlassIcon, CalendarIcon, XMarkIcon, TrashIcon, CogIcon, FunnelIcon } from '@heroicons/react/24/outline';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { getTypeIcon, getAggTypeColor, getAllTimeDimensions } from '../../data/cubeData';
import { fetchMetaData, parseMetaData, handleApiError } from '../../services/api';

const CubeSidebar = ({ selectedFilters = {}, onFilterChange, dateRange = {}, onDateRangeChange, onOpenFilterDialog, advancedFilters = [], onCubeMetadataLoad }) => {
  const [expandedCubes, setExpandedCubes] = useState({});
  const [expandedSections, setExpandedSections] = useState({});
  const [searchTerms, setSearchTerms] = useState({});
  const [cubes, setCubes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dateValidationError, setDateValidationError] = useState('');

  // Fetch cube metadata from API only on initial load
  useEffect(() => {
    const loadMetaData = async () => {
      try {
        setLoading(true);
        setError(null);
        // Use default config for initial meta data load
        const response = await fetchMetaData();
        const cubeData = parseMetaData(response);
        setCubes(cubeData);
        
        // Pass cube metadata to parent component
        if (onCubeMetadataLoad) {
          onCubeMetadataLoad(cubeData);
        }
      } catch (err) {
        const errorMessage = handleApiError(err, 'Meta data fetch');
        setError(errorMessage.message);
        console.error('Failed to load cube metadata:', err);
      } finally {
        setLoading(false);
      }
    };

    loadMetaData();
  }, []); // Only run on mount, not when apiConfig changes

  // Filter visible cubes - only show public and visible cubes
  const visibleCubes = useMemo(() => {
    return cubes.filter(cube => cube.isVisible === true && cube.public === true);
  }, [cubes]);

  // Get available time dimensions from all cubes
  const availableTimeDimensions = useMemo(() => {
    const timeDimensions = [];
    visibleCubes.forEach(cube => {
      cube.dimensions.forEach(dimension => {
        if (dimension.isVisible === true && dimension.public === true && dimension.type === 'time') {
          timeDimensions.push({
            ...dimension,
            cubeName: cube.name,
            cubeTitle: cube.title
          });
        }
      });
    });
    return timeDimensions;
  }, [visibleCubes]);

  // Toggle cube expansion
  const toggleCube = (cubeName) => {
    setExpandedCubes(prev => ({
      ...prev,
      [cubeName]: !prev[cubeName]
    }));
  };

  // Toggle section expansion (measures, dimensions, segments)
  const toggleSection = (cubeSection) => {
    setExpandedSections(prev => ({
      ...prev,
      [cubeSection]: !prev[cubeSection]
    }));
  };

  // Handle search term changes
  const handleSearchChange = (sectionKey, term) => {
    setSearchTerms(prev => ({
      ...prev,
      [sectionKey]: term
    }));
  };

  // Handle checkbox selection
  const handleCheckboxChange = (type, item) => {
    const key = `${type}_${item.name}`;
    const currentSelections = selectedFilters[type] || [];
    
    let newSelections;
    if (currentSelections.includes(item.name)) {
      newSelections = currentSelections.filter(name => name !== item.name);
    } else {
      newSelections = [...currentSelections, item.name];
    }

    onFilterChange({
      ...selectedFilters,
      [type]: newSelections
    });
  };

  // Handle date range changes with validation
  const handleDateChange = (field, date) => {
    const newDateRange = {
      ...dateRange,
      [field]: date
    };

    // Validate date selection
    const { startDate, endDate, selectedTimeDimension } = newDateRange;
    
    if ((startDate && !endDate) || (!startDate && endDate)) {
      setDateValidationError('Both start and end dates must be selected, or neither should be selected.');
    } else if (startDate && endDate && startDate > endDate) {
      setDateValidationError('Start date cannot be after end date.');
    } else if ((startDate || endDate) && !selectedTimeDimension) {
      setDateValidationError('Please select a time dimension when using date range filters.');
    } else {
      setDateValidationError('');
    }

    onDateRangeChange(newDateRange);
  };

  // Handle time dimension selection
  const handleTimeDimensionChange = (timeDimension) => {
    const newDateRange = {
      ...dateRange,
      selectedTimeDimension: timeDimension
    };

    // Validate selection
    const { startDate, endDate } = newDateRange;
    if ((startDate || endDate) && !timeDimension) {
      setDateValidationError('Please select a time dimension when using date range filters.');
    } else if ((startDate && !endDate) || (!startDate && endDate)) {
      setDateValidationError('Both start and end dates must be selected, or neither should be selected.');
    } else if (startDate && endDate && startDate > endDate) {
      setDateValidationError('Start date cannot be after end date.');
    } else {
      setDateValidationError('');
    }

    onDateRangeChange(newDateRange);
  };


  // Clear date range
  const clearDateRange = () => {
    setDateValidationError('');
    onDateRangeChange({ startDate: null, endDate: null, selectedTimeDimension: null });
  };

  // Check if date range is valid and complete
  const isDateRangeValid = () => {
    const { startDate, endDate, selectedTimeDimension } = dateRange;
    return (startDate && endDate && selectedTimeDimension && startDate <= endDate) || (!startDate && !endDate && !selectedTimeDimension);
  };

  // Check if date range is selected
  const hasDateRange = () => {
    return dateRange.startDate && dateRange.endDate && dateRange.selectedTimeDimension;
  };

  // Check if any date filter components are set
  const hasAnyDateComponents = () => {
    return dateRange.startDate || dateRange.endDate || dateRange.selectedTimeDimension;
  };

  // Check if any filters are applied
  const hasAnyFilters = () => {
    return (selectedFilters.measures && selectedFilters.measures.length > 0) ||
           (selectedFilters.dimensions && selectedFilters.dimensions.length > 0) ||
           (selectedFilters.segments && selectedFilters.segments.length > 0) ||
           hasAnyDateComponents();
  };

  // Clear all filters and date range
  const clearAllFilters = () => {
    // Clear cube filters
    onFilterChange({
      measures: [],
      dimensions: [],
      segments: []
    });
    
    // Clear date range
    clearDateRange();
    
    // Clear search terms
    setSearchTerms({});
    
    // Reset validation error
    setDateValidationError('');
  };

  // Filter items based on search term
  const filterItems = (items, searchTerm) => {
    if (!searchTerm) return items;
    return items.filter(item => 
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.shortTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  // Render section items (measures, dimensions, segments)
  const renderSectionItems = (items, type, cubeName, sectionKey) => {
    const searchTerm = searchTerms[sectionKey] || '';
    const filteredItems = filterItems(items, searchTerm);
    const currentSelections = selectedFilters[type] || [];

    if (filteredItems.length === 0) {
      return (
        <div className="text-xs text-gray-500 italic px-3 py-1.5">
          {searchTerm ? 'No matches' : `No ${type}`}
        </div>
      );
    }

    return (
      <div className="space-y-0.5">
        {filteredItems.map((item) => (
          <div
            key={item.name}
            className="flex items-center px-3 py-1.5 hover:bg-gray-50 cursor-pointer"
            onClick={() => handleCheckboxChange(type, item)}
          >
            <input
              type="checkbox"
              checked={currentSelections.includes(item.name)}
              onChange={() => handleCheckboxChange(type, item)}
              className="h-3.5 w-3.5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
              onClick={(e) => e.stopPropagation()}
            />
            <div className="ml-2.5 flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs">{getTypeIcon(item.type)}</span>
                <span className="text-xs font-medium text-gray-900 truncate">
                  {item.shortTitle}
                </span>
                {item.aggType && (
                  <span className={`px-1.5 py-0.5 text-xs rounded ${getAggTypeColor(item.aggType)}`}>
                    {item.aggType}
                  </span>
                )}
              </div>
              <div className="text-xs text-gray-500 truncate" title={item.title}>
                {item.title}
              </div>
              {item.type && (
                <div className="text-xs text-gray-400">
                  {item.type}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  };

  // Render search box for a section
  const renderSearchBox = (sectionKey, placeholder) => (
    <div className="px-3 py-1.5 border-b border-gray-200">
      <div className="relative">
        <MagnifyingGlassIcon className="h-3.5 w-3.5 absolute left-2.5 top-1/2 transform -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder={placeholder}
          value={searchTerms[sectionKey] || ''}
          onChange={(e) => handleSearchChange(sectionKey, e.target.value)}
          className="w-full pl-8 pr-2 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>
    </div>
  );

  // Render section header with toggle
  const renderSectionHeader = (title, count, sectionKey, isExpanded) => (
    <div
      className="flex items-center justify-between px-3 py-2 bg-white border-b border-gray-200 cursor-pointer hover:bg-gray-50"
      onClick={() => toggleSection(sectionKey)}
    >
      <div className="flex items-center gap-1.5">
        {isExpanded ? (
          <ChevronDownIcon className="h-3.5 w-3.5 text-gray-500" />
        ) : (
          <ChevronRightIcon className="h-3.5 w-3.5 text-gray-500" />
        )}
        <span className="text-xs font-medium text-gray-900">{title}</span>
        <span className="bg-gray-200 text-gray-700 px-1.5 py-0.5 rounded text-xs">
          {count}
        </span>
      </div>
    </div>
  );

  // Get selection count for a type
  const getSelectionCount = (type) => {
    return (selectedFilters[type] || []).length;
  };

  // Get cube color scheme based on index
  const getCubeColorScheme = (index) => {
    const colorSchemes = [
      { bg: 'bg-blue-50', border: 'border-blue-200', header: 'bg-blue-100', text: 'text-blue-900', accent: 'bg-blue-500' },
      { bg: 'bg-emerald-50', border: 'border-emerald-200', header: 'bg-emerald-100', text: 'text-emerald-900', accent: 'bg-emerald-500' },
      { bg: 'bg-purple-50', border: 'border-purple-200', header: 'bg-purple-100', text: 'text-purple-900', accent: 'bg-purple-500' },
      { bg: 'bg-orange-50', border: 'border-orange-200', header: 'bg-orange-100', text: 'text-orange-900', accent: 'bg-orange-500' },
      { bg: 'bg-teal-50', border: 'border-teal-200', header: 'bg-teal-100', text: 'text-teal-900', accent: 'bg-teal-500' },
      { bg: 'bg-rose-50', border: 'border-rose-200', header: 'bg-rose-100', text: 'text-rose-900', accent: 'bg-rose-500' }
    ];
    return colorSchemes[index % colorSchemes.length];
  };

  return (
    <div className="w-72 bg-white border-r border-gray-200 h-full overflow-y-auto">
      <div className="p-3 border-b border-gray-200">
        <div className="flex items-center justify-between mb-1">
          <h2 className="text-base font-semibold text-gray-900">Data Explorer</h2>
          {hasAnyFilters() && (
            <button
              onClick={clearAllFilters}
              className="flex items-center gap-1 px-2 py-1 text-xs bg-red-50 text-red-700 border border-red-200 rounded hover:bg-red-100 hover:border-red-300 transition-colors"
              title="Clear all filters and date range"
            >
              <TrashIcon className="h-3 w-3" />
              Clear
            </button>
          )}
        </div>
        <p className="text-xs text-gray-600">
          Select measures, dimensions, and segments
        </p>
      </div>

      {/* Selection Summary */}
      {(getSelectionCount('measures') > 0 || getSelectionCount('dimensions') > 0 || getSelectionCount('segments') > 0) && (
        <div className="p-3 bg-blue-50 border-b border-gray-200">
          <div className="text-xs font-medium text-blue-900 mb-1.5">Active Selections</div>
          <div className="flex flex-wrap gap-1">
            {getSelectionCount('measures') > 0 && (
              <span className="bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded text-xs">
                {getSelectionCount('measures')} M
              </span>
            )}
            {getSelectionCount('dimensions') > 0 && (
              <span className="bg-green-100 text-green-800 px-1.5 py-0.5 rounded text-xs">
                {getSelectionCount('dimensions')} D
              </span>
            )}
            {getSelectionCount('segments') > 0 && (
              <span className="bg-purple-100 text-purple-800 px-1.5 py-0.5 rounded text-xs">
                {getSelectionCount('segments')} S
              </span>
            )}
          </div>
        </div>
      )}

      {/* Advanced Filters Section */}
      <div className="border-b border-gray-200">
        <div className="p-3">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              <FunnelIcon className="h-3.5 w-3.5 text-gray-500" />
              <span className="text-xs font-medium text-gray-900">Advanced Filters</span>
            </div>
            <button
              onClick={onOpenFilterDialog}
              className="flex items-center gap-1 px-2 py-1 text-xs bg-blue-600 text-white border border-blue-600 rounded hover:bg-blue-700 transition-colors"
            >
              <FunnelIcon className="h-3 w-3" />
              Add
            </button>
          </div>
          
          {/* Advanced Filters Summary */}
          {advancedFilters.length > 0 ? (
            <div className="space-y-1.5">
              {advancedFilters.map((filter, index) => (
                <div key={filter.id || index} className="bg-purple-50 border border-purple-200 rounded p-1.5">
                  <div className="text-xs font-medium text-purple-900 truncate">
                    {filter.member}
                  </div>
                  <div className="text-xs text-purple-700 truncate">
                    {filter.operator} [{filter.values.join(', ')}]
                  </div>
                </div>
              ))}
              <div className="text-xs text-gray-500">
                {advancedFilters.length} filter{advancedFilters.length !== 1 ? 's' : ''} applied
              </div>
            </div>
          ) : (
            <div className="text-xs text-gray-500">
              No advanced filters. Click "Add" to create.
            </div>
          )}
        </div>
      </div>

      {/* Date Range Filter */}
      <div className="border-b border-gray-200">
        <div className="p-3">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              <CalendarIcon className="h-3.5 w-3.5 text-gray-500" />
              <span className="text-xs font-medium text-gray-900">Date Range</span>
            </div>
            {hasDateRange() && (
              <button
                onClick={clearDateRange}
                className="text-xs text-red-600 hover:text-red-800 flex items-center gap-0.5"
              >
                <XMarkIcon className="h-3 w-3" />
                Clear
              </button>
            )}
          </div>
          
          <div className="space-y-2">
            {/* Time Dimension Dropdown */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Time Dimension
              </label>
              <select
                value={dateRange.selectedTimeDimension || ''}
                onChange={(e) => handleTimeDimensionChange(e.target.value || null)}
                className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select time dimension...</option>
                {availableTimeDimensions.map((timeDim) => (
                  <option key={timeDim.name} value={timeDim.name}>
                    {timeDim.shortTitle} ({timeDim.cubeTitle})
                  </option>
                ))}
              </select>
              {availableTimeDimensions.length === 0 && (
                <div className="text-xs text-gray-500 mt-1">
                  No time dimensions available
                </div>
              )}
            </div>

            {/* Start Date */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Start Date
              </label>
              <DatePicker
                selected={dateRange.startDate}
                onChange={(date) => handleDateChange('startDate', date)}
                selectsStart
                startDate={dateRange.startDate}
                endDate={dateRange.endDate}
                placeholderText="Select start date"
                className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                dateFormat="yyyy-MM-dd"
                isClearable
                disabled={!dateRange.selectedTimeDimension}
                showYearDropdown
                scrollableYearDropdown
                yearDropdownItemNumber={15}
                showMonthDropdown
                dropdownMode="select"
              />
            </div>

            {/* End Date */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                End Date
              </label>
              <DatePicker
                selected={dateRange.endDate}
                onChange={(date) => handleDateChange('endDate', date)}
                selectsEnd
                startDate={dateRange.startDate}
                endDate={dateRange.endDate}
                minDate={dateRange.startDate}
                placeholderText="Select end date"
                className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                dateFormat="yyyy-MM-dd"
                isClearable
                disabled={!dateRange.selectedTimeDimension}
                showYearDropdown
                scrollableYearDropdown
                yearDropdownItemNumber={15}
                showMonthDropdown
                dropdownMode="select"
              />
            </div>

            {/* Date validation error */}
            {dateValidationError && (
              <div className="text-xs text-red-600 bg-red-50 p-1.5 rounded">
                {dateValidationError}
              </div>
            )}

            {/* Date range status */}
            {hasDateRange() && isDateRangeValid() && (
              <div className="text-xs text-green-600 bg-green-50 p-1.5 rounded">
                ✓ {dateRange.startDate.toISOString().split('T')[0]} to {dateRange.endDate.toISOString().split('T')[0]}
                <br />
                ✓ {availableTimeDimensions.find(td => td.name === dateRange.selectedTimeDimension)?.shortTitle}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="p-6 text-center">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-3 text-xs text-gray-600">Loading cubes...</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="p-3 bg-red-50 border-b border-gray-200">
          <div className="text-xs text-red-800 mb-1.5">Failed to load cube data</div>
          <div className="text-xs text-red-600">{error}</div>
          <button
            onClick={() => window.location.reload()}
            className="mt-1.5 text-xs bg-red-100 text-red-800 px-2 py-1 rounded hover:bg-red-200"
          >
            Retry
          </button>
        </div>
      )}

      {/* Cubes List */}
      {!loading && !error && (
        <div className="divide-y divide-gray-100">
          {visibleCubes.map((cube, index) => {
          const isCubeExpanded = expandedCubes[cube.name];
          const measuresKey = `${cube.name}_measures`;
          const dimensionsKey = `${cube.name}_dimensions`;
          const segmentsKey = `${cube.name}_segments`;
          const colorScheme = getCubeColorScheme(index);

          return (
            <div key={cube.name} className={`border-l-4 ${colorScheme.accent} ${colorScheme.bg}`}>
              {/* Cube Header */}
              <div
                className={`flex items-center justify-between px-3 py-3 cursor-pointer hover:opacity-90 ${colorScheme.header}`}
                onClick={() => toggleCube(cube.name)}
              >
                <div className="flex items-center gap-2">
                  {isCubeExpanded ? (
                    <ChevronDownIcon className="h-4 w-4 text-gray-500" />
                  ) : (
                    <ChevronRightIcon className="h-4 w-4 text-gray-500" />
                  )}
                  <div>
                    <div className={`text-sm font-medium ${colorScheme.text}`}>{cube.title}</div>
                    <div className="text-xs text-gray-500">{cube.name}</div>
                  </div>
                </div>
                <div className="flex gap-1">
                  {cube.measures.filter(m => m.isVisible === true && m.public === true).length > 0 && (
                    <span className="bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded text-xs">
                      {cube.measures.filter(m => m.isVisible === true && m.public === true).length}M
                    </span>
                  )}
                  {cube.dimensions.filter(d => d.isVisible === true && d.public === true).length > 0 && (
                    <span className="bg-green-100 text-green-800 px-1.5 py-0.5 rounded text-xs">
                      {cube.dimensions.filter(d => d.isVisible === true && d.public === true).length}D
                    </span>
                  )}
                  {cube.segments.filter(s => s.isVisible === true && s.public === true).length > 0 && (
                    <span className="bg-purple-100 text-purple-800 px-1.5 py-0.5 rounded text-xs">
                      {cube.segments.filter(s => s.isVisible === true && s.public === true).length}S
                    </span>
                  )}
                </div>
              </div>

              {/* Cube Content */}
              {isCubeExpanded && (
                <div className={`${colorScheme.bg}`}>
                  {/* Measures Section */}
                  {cube.measures.filter(m => m.isVisible === true && m.public === true).length > 0 && (
                    <div className="border-b border-gray-200">
                      {renderSectionHeader(
                        'Measures',
                        cube.measures.filter(m => m.isVisible === true && m.public === true).length,
                        measuresKey,
                        expandedSections[measuresKey]
                      )}
                      {expandedSections[measuresKey] && (
                        <div className="bg-white">
                          {renderSearchBox(measuresKey, 'Search measures...')}
                          {renderSectionItems(
                            cube.measures.filter(m => m.isVisible === true && m.public === true),
                            'measures',
                            cube.name,
                            measuresKey
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Dimensions Section */}
                  {cube.dimensions.filter(d => d.isVisible === true && d.public === true).length > 0 && (
                    <div className="border-b border-gray-200">
                      {renderSectionHeader(
                        'Dimensions',
                        cube.dimensions.filter(d => d.isVisible === true && d.public === true).length,
                        dimensionsKey,
                        expandedSections[dimensionsKey]
                      )}
                      {expandedSections[dimensionsKey] && (
                        <div className="bg-white">
                          {renderSearchBox(dimensionsKey, 'Search dimensions...')}
                          {renderSectionItems(
                            cube.dimensions.filter(d => d.isVisible === true && d.public === true),
                            'dimensions',
                            cube.name,
                            dimensionsKey
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Segments Section */}
                  {cube.segments.filter(s => s.isVisible === true && s.public === true).length > 0 && (
                    <div>
                      {renderSectionHeader(
                        'Segments',
                        cube.segments.filter(s => s.isVisible === true && s.public === true).length,
                        segmentsKey,
                        expandedSections[segmentsKey]
                      )}
                      {expandedSections[segmentsKey] && (
                        <div className="bg-white">
                          {renderSearchBox(segmentsKey, 'Search segments...')}
                          {renderSectionItems(
                            cube.segments.filter(s => s.isVisible === true && s.public === true),
                            'segments',
                            cube.name,
                            segmentsKey
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Empty state for cube with no visible items */}
                  {cube.measures.filter(m => m.isVisible === true && m.public === true).length === 0 &&
                   cube.dimensions.filter(d => d.isVisible === true && d.public === true).length === 0 &&
                   cube.segments.filter(s => s.isVisible === true && s.public === true).length === 0 && (
                    <div className="px-3 py-6 text-center text-gray-500">
                      <div className="text-xs">No visible items in this cube</div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}

          {/* Empty state for no cubes */}
          {visibleCubes.length === 0 && (
            <div className="p-6 text-center text-gray-500">
              <div className="text-xs">No cubes available</div>
              <div className="text-xs mt-1">Check your API connection</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CubeSidebar;