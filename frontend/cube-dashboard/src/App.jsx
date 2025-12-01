import React, { useState, useEffect, useMemo } from 'react';
import CubeSidebar from './components/Layout/CubeSidebar';
import Header from './components/Layout/Header';
import StatsCards from './components/Dashboard/StatsCards';
import DataTable from './components/Table/DataTable';
import ErrorPopup from './components/Common/ErrorPopup';
import JsonEditor from './components/Common/JsonEditor';
import FilterDialog from './components/Common/FilterDialog';
import InfoOverlay from './components/Common/InfoOverlay';
import {
  fetchDashboardData,
  fetchTableData,
  fetchTableDataRaw,
  parseTableData,
  handleApiError,
  validateDateRange
} from './services/api';
import {
  generateTableColumns,
  generateDashboardStats
} from './data/mockData.jsx';

function App() {
  const [tableData, setTableData] = useState({ headers: [], rows: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [apiError, setApiError] = useState(null);
  const [lastError, setLastError] = useState(null);
  const [cubeFilters, setCubeFilters] = useState({
    measures: [],
    dimensions: [],
    segments: []
  });
  const [dateRange, setDateRange] = useState({
    startDate: null,
    endDate: null,
    selectedTimeDimension: null
  });
  const [apiConfig, setApiConfig] = useState({
    clientId: '',
    userCode: '',
    viewType: 'team'
  });
  const [advancedFilters, setAdvancedFilters] = useState([]);
  const [isFilterDialogOpen, setIsFilterDialogOpen] = useState(false);
  const [cubeMetadata, setCubeMetadata] = useState([]);
  const [isInfoOverlayOpen, setIsInfoOverlayOpen] = useState(false);
  const [lastExecutedRequest, setLastExecutedRequest] = useState(null);

  // Load table data based on current filters
  const loadTableData = async (filters = cubeFilters, range = dateRange, config = apiConfig, advFilters = advancedFilters) => {
    try {
      setLoading(true);
      setError(null);
      setApiError(null);

      // Validate date range before making API call
      const dateValidation = validateDateRange(range);
      if (!dateValidation.isValid) {
        setError(dateValidation.error);
        setLoading(false);
        return;
      }

      // Fetch data with current filters, advanced filters, and API config
      const response = await fetchDashboardData(filters, range, advFilters, config);
      const parsedData = parseTableData(response);
      
      setTableData(parsedData);
      // Clear last error on successful response
      setLastError(null);
      
      // Store the last executed request for JsonEditor display
      setLastExecutedRequest(response.requestBody || null);
    } catch (err) {
      console.error('Failed to load table data:', err);
      console.log('Error details:', {
        isApiError: err.isApiError,
        isNetworkError: err.isNetworkError,
        response: err.response,
        message: err.message
      });
      
      // Clear table data on error
      setTableData({ headers: [], rows: [] });
      
      // Handle API errors - store but don't show popup automatically
      if (err.isApiError && err.response) {
        console.log('Storing last API error:', err.response);
        // Store the last error for manual viewing
        setLastError(err.response);
        setError('API error occurred. Click "Check Error" button to view details.');
      } else if (err.isNetworkError) {
        console.log('Network error detected');
        setError('Network error: Please check if the server is running');
      } else {
        console.log('General error detected');
        setError(err.message || 'An unexpected error occurred');
      }
    } finally {
      setLoading(false);
    }
  };

  // Initial data load
  useEffect(() => {
    loadTableData();
  }, []);

  // Debounced API config to prevent API calls on every character change
  const [debouncedApiConfig, setDebouncedApiConfig] = useState(apiConfig);

  // Debounce API config changes by 2 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedApiConfig(apiConfig);
    }, 2000);

    return () => clearTimeout(timer);
  }, [apiConfig]);

  // Reload data when filters change (using debounced API config)
  useEffect(() => {
    if (cubeFilters.measures.length > 0 || cubeFilters.dimensions.length > 0 || cubeFilters.segments.length > 0) {
      loadTableData(cubeFilters, dateRange, debouncedApiConfig, advancedFilters);
    } else {
      // Load default data when no filters are selected
      loadTableData({
        measures: [],
        dimensions: [],
        segments: []
      }, dateRange, debouncedApiConfig, advancedFilters);
    }
  }, [cubeFilters, dateRange, debouncedApiConfig, advancedFilters]);

  // Handle cube filter changes from sidebar
  const handleCubeFiltersChange = (newFilters) => {
    setCubeFilters(newFilters);
  };

  // Handle date range changes
  const handleDateRangeChange = (newDateRange) => {
    setDateRange(newDateRange);
  };

  // Handle API config changes
  const handleApiConfigChange = (newConfig) => {
    setApiConfig(newConfig);
  };

  // Check if date range is valid for API call
  const isDateRangeValid = () => {
    const { startDate, endDate } = dateRange;
    return (startDate && endDate && startDate <= endDate) || (!startDate && !endDate);
  };

  // Generate table columns based on headers
  const tableColumns = useMemo(() => {
    return tableData.headers.length > 0 ? generateTableColumns(tableData.headers) : [];
  }, [tableData.headers]);

  // Generate dashboard statistics
  const dashboardStats = useMemo(() => {
    return generateDashboardStats(tableData.rows || []);
  }, [tableData.rows]);

  // Retry function for error state
  const handleRetry = () => {
    loadTableData(cubeFilters, dateRange, apiConfig);
  };

  // Close API error popup
  const closeApiErrorPopup = () => {
    setApiError(null);
  };

  // Test error popup (show last error only if it exists)
  const testErrorPopup = () => {
    if (lastError) {
      // Show the last actual error that occurred
      setApiError(lastError);
    }
    // Do nothing if no error exists - popup should not open
  };

  // Handle advanced filters
  const handleAdvancedFiltersChange = (newFilters) => {
    setAdvancedFilters(newFilters);
  };

  // Open filter dialog
  const openFilterDialog = () => {
    setIsFilterDialogOpen(true);
  };

  // Close filter dialog
  const closeFilterDialog = () => {
    setIsFilterDialogOpen(false);
  };

  // Handle cube metadata loaded from sidebar
  const handleCubeMetadataLoad = (metadata) => {
    setCubeMetadata(metadata);
  };

  // Open info overlay
  const openInfoOverlay = () => {
    setIsInfoOverlayOpen(true);
  };

  // Close info overlay
  const closeInfoOverlay = () => {
    setIsInfoOverlayOpen(false);
  };

  // Generate available members for filter dialog from cube metadata
  const availableMembers = useMemo(() => {
    const members = [];
    
    cubeMetadata.forEach(cube => {
      if (cube.isVisible === true && cube.public === true) {
        // Add measures
        cube.measures?.forEach(measure => {
          if (measure.isVisible === true && measure.public === true) {
            members.push({
              name: measure.name,
              title: measure.title,
              shortTitle: measure.shortTitle,
              type: 'measure',
              cube: cube.name,
              cubeTitle: cube.title
            });
          }
        });
        
        // Add dimensions
        cube.dimensions?.forEach(dimension => {
          if (dimension.isVisible === true && dimension.public === true) {
            members.push({
              name: dimension.name,
              title: dimension.title,
              shortTitle: dimension.shortTitle,
              type: 'dimension',
              cube: cube.name,
              cubeTitle: cube.title
            });
          }
        });
        
        // Add segments
        cube.segments?.forEach(segment => {
          if (segment.isVisible === true && segment.public === true) {
            members.push({
              name: segment.name,
              title: segment.title,
              shortTitle: segment.shortTitle,
              type: 'segment',
              cube: cube.name,
              cubeTitle: cube.title
            });
          }
        });
      }
    });
    
    return members;
  }, [cubeMetadata]);

  // Handle manual API call from JSON editor
  const handleManualApiCall = async (requestBody) => {
    try {
      setLoading(true);
      setError(null);
      setApiError(null);

      // Use the raw request body directly without any processing
      const response = await fetchTableDataRaw(requestBody);

      const parsedData = parseTableData(response);
      setTableData(parsedData);
      setLastError(null);
      
      // Store the last executed request for JsonEditor display
      setLastExecutedRequest(requestBody);
    } catch (err) {
      console.error('Manual API call failed:', err);
      console.log('Error details:', {
        isApiError: err.isApiError,
        isNetworkError: err.isNetworkError,
        response: err.response,
        message: err.message
      });
      
      // Clear table data on error
      setTableData({ headers: [], rows: [] });
      
      // Handle API errors - store but don't show popup automatically
      if (err.isApiError && err.response) {
        console.log('Storing last API error:', err.response);
        setLastError(err.response);
        setError('Manual API call failed. Click "Check Error" button to view details.');
      } else if (err.isNetworkError) {
        console.log('Network error detected');
        setError('Network error: Please check if the server is running');
      } else {
        console.log('General error detected');
        setError(err.message || 'Manual API call failed');
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading && tableData.rows.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
          <p className="text-sm text-gray-500 mt-2">Connecting to API server...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Cube-based Sidebar */}
      <CubeSidebar
        selectedFilters={cubeFilters}
        onFilterChange={handleCubeFiltersChange}
        dateRange={dateRange}
        onDateRangeChange={handleDateRangeChange}
        onOpenFilterDialog={openFilterDialog}
        advancedFilters={advancedFilters}
        onCubeMetadataLoad={handleCubeMetadataLoad}
      />
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <Header
          apiConfig={apiConfig}
          onApiConfigChange={handleApiConfigChange}
          onOpenInfoOverlay={openInfoOverlay}
        />
        
        {/* Debug Test Button - Remove in production */}
        <div className="p-2 bg-yellow-50 border-b border-yellow-200">
          <button
            onClick={testErrorPopup}
            className="px-3 py-1 text-xs bg-yellow-200 text-yellow-800 rounded hover:bg-yellow-300"
          >
            Check Error
          </button>
          <span className="ml-3 text-xs text-gray-600">
            Last Error: {lastError ? 'Available' : 'None'}
          </span>
        </div>
        
        {/* Main Content Area */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-6">
          <div className="space-y-6">
            {/* Error State */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-medium text-red-800">Failed to load data</h3>
                    <p className="text-sm text-red-600 mt-1">{error}</p>
                  </div>
                  <button
                    onClick={handleRetry}
                    className="bg-red-100 text-red-800 px-3 py-1 rounded text-sm hover:bg-red-200"
                  >
                    Retry
                  </button>
                </div>
              </div>
            )}

            {/* Dashboard Statistics */}
            {/* <StatsCards stats={dashboardStats} /> */}
            
            {/* Filter Summary Panel */}
            {(cubeFilters.measures.length > 0 || cubeFilters.dimensions.length > 0 || cubeFilters.segments.length > 0) && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-900">Active Query Filters</h3>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    {loading && (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
                        <span>Updating...</span>
                      </>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {cubeFilters.measures.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-blue-900 mb-2">Selected Measures ({cubeFilters.measures.length})</h4>
                      <div className="space-y-1">
                        {cubeFilters.measures.map((measure, index) => (
                          <div key={index} className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded">
                            {measure}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {cubeFilters.dimensions.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-green-900 mb-2">Selected Dimensions ({cubeFilters.dimensions.length})</h4>
                      <div className="space-y-1">
                        {cubeFilters.dimensions.map((dimension, index) => (
                          <div key={index} className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded">
                            {dimension}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {cubeFilters.segments.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-purple-900 mb-2">Selected Segments ({cubeFilters.segments.length})</h4>
                      <div className="space-y-1">
                        {cubeFilters.segments.map((segment, index) => (
                          <div key={index} className="text-xs bg-purple-50 text-purple-700 px-2 py-1 rounded">
                            {segment}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                
                {/* Date Range Display */}
                {dateRange.startDate && dateRange.endDate && dateRange.selectedTimeDimension && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <h4 className="text-sm font-medium text-gray-900 mb-2">Date Range Filter</h4>
                    <div className="space-y-1">
                      <div className="text-xs bg-gray-50 text-gray-700 px-2 py-1 rounded inline-block">
                        {dateRange.startDate.toISOString().split('T')[0]} to {dateRange.endDate.toISOString().split('T')[0]}
                      </div>
                      <div className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded inline-block">
                        Time Dimension: {dateRange.selectedTimeDimension}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
            
            {/* Data Table */}
            <div className="bg-white rounded-lg shadow-sm">
              <div className="px-6 py-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium text-gray-900">Query Results</h3>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span>{tableData.rows.length} rows</span>
                    {loading && (
                      <div className="flex items-center gap-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
                        <span>Loading...</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <DataTable
                data={tableData.rows}
                columns={tableColumns}
              />
            </div>
            
            {/* No Data Panel */}
            {tableData.rows.length === 0 && !loading && !error && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
                <div className="text-gray-400 mb-4">
                  <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Data Available</h3>
                <p className="text-gray-500">
                  {cubeFilters.measures.length === 0 && cubeFilters.dimensions.length === 0 && cubeFilters.segments.length === 0
                    ? 'Select measures, dimensions, or segments from the sidebar to view data.'
                    : 'No records match your current filter criteria. Try adjusting your selections.'}
                </p>
              </div>
            )}

            {/* JSON Editor for Manual API Requests */}
            <JsonEditor
              currentFilters={cubeFilters}
              dateRange={dateRange}
              apiConfig={apiConfig}
              advancedFilters={advancedFilters}
              lastExecutedRequest={lastExecutedRequest}
              onManualApiCall={handleManualApiCall}
            />
          </div>
        </main>
      </div>

      {/* API Error Popup */}
      <ErrorPopup
        error={apiError}
        onClose={closeApiErrorPopup}
      />

      {/* Advanced Filter Dialog */}
      <FilterDialog
        isOpen={isFilterDialogOpen}
        onClose={closeFilterDialog}
        filters={advancedFilters}
        onFiltersChange={handleAdvancedFiltersChange}
        availableMembers={availableMembers}
      />

      {/* Information Overlay */}
      <InfoOverlay
        isOpen={isInfoOverlayOpen}
        onClose={closeInfoOverlay}
      />
    </div>
  );
}

export default App;
