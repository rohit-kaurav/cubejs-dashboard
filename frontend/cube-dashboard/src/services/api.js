// API Configuration
const API_BASE_URL = 'http://localhost:3000/api';

// Default request configuration
const DEFAULT_CONFIG = {
  clientId: "hdfcme",
  user: {
    code: "100"
  }
};

// Generic API call function
const apiCall = async (endpoint, data = {}, customConfig = null) => {
  // Use custom config if provided, otherwise use defaults
  const config = customConfig ? {
    clientId: customConfig.clientId || DEFAULT_CONFIG.clientId,
    user: {
      code: customConfig.userCode || DEFAULT_CONFIG.user.code
    }
  } : DEFAULT_CONFIG;

  // Handle viewType from custom config for params.view
  let requestData = { ...config, ...data };
  if (customConfig && customConfig.viewType && data.params) {
    requestData = {
      ...config,
      ...data,
      params: {
        ...data.params,
        view: customConfig.viewType
      }
    };
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestData),
    });

    const result = await response.json();

    if (!response.ok) {
      // Create enhanced error object with response data
      const apiError = new Error(`API Error: ${response.status}`);
      apiError.status = response.status;
      apiError.statusText = response.statusText;
      apiError.response = result;
      apiError.isApiError = true;
      throw apiError;
    }

    return result;
  } catch (error) {
    console.error(`API call failed for ${endpoint}:`, error);
    
    // If it's already an API error, re-throw as is
    if (error.isApiError) {
      throw error;
    }
    
    // For network errors, create a structured error
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      const networkError = new Error('Network Error');
      networkError.isNetworkError = true;
      networkError.originalError = error.message;
      throw networkError;
    }
    
    throw error;
  }
};

// 1. Meta API - Get cube metadata for sidebar
export const fetchMetaData = async (customConfig = null) => {
  try {
    const response = await apiCall('/users/meta', {}, customConfig);
    return response;
  } catch (error) {
    console.error('Failed to fetch meta data:', error);
    throw new Error('Failed to load cube metadata');
  }
};

// 2. List API - Get table data with query parameters
export const fetchTableData = async (queryParams = {}, customConfig = null) => {
  const defaultQuery = {
    query: {
      dimensions: [],
      measures: [],
      segments: [],
      filters: [],
      timeDimensions: [],
      order: {}
    }
  };

  const defaultParams = {
    view: "team",
    leadAccessDisabled: false
  };

  try {
    const requestData = {
      params: {
        ...defaultParams,
        ...queryParams.params
      },
      query: {
        query: {
          ...defaultQuery.query,
          ...queryParams.query
        }
      }
    };

    const response = await apiCall('/users/list', requestData, customConfig);
    return response;
  } catch (error) {
    console.error('Failed to fetch table data:', error);
    // Don't wrap API errors - let them pass through with their original structure
    if (error.isApiError || error.isNetworkError) {
      throw error;
    }
    throw new Error('Failed to load table data');
  }
};

// Direct API call for manual requests from JsonEditor
export const fetchTableDataRaw = async (rawRequestBody, customConfig = null) => {
  try {
    // Use the raw request body directly without any processing
    const response = await apiCall('/users/list', rawRequestBody, customConfig);
    return response;
  } catch (error) {
    console.error('Failed to fetch table data with raw request:', error);
    // Don't wrap API errors - let them pass through with their original structure
    if (error.isApiError || error.isNetworkError) {
      throw error;
    }
    throw new Error('Failed to load table data');
  }
};

// Build query object from selected filters
export const buildQuery = (selectedFilters, dateRange = null) => {
  const query = {
    dimensions: selectedFilters.dimensions || [],
    measures: selectedFilters.measures || [],
    segments: selectedFilters.segments || [],
    filters: [],
    timeDimensions: [],
    order: {}
  };

  // Add date range filter only if both dates and time dimension are selected and valid
  if (dateRange && dateRange.startDate && dateRange.endDate && dateRange.selectedTimeDimension &&
      dateRange.startDate <= dateRange.endDate) {
    query.timeDimensions.push({
      dimension: dateRange.selectedTimeDimension,
      dateRange: [
        dateRange.startDate.toISOString().split('T')[0],
        dateRange.endDate.toISOString().split('T')[0]
      ]
    });
  }

  // Add default ordering if measures are selected
  if (query.measures.length > 0) {
    query.order[query.measures[0]] = "desc";
  }

  return query;
};

// Validate date range before API call
export const validateDateRange = (dateRange) => {
  if (!dateRange) return { isValid: true, error: null };
  
  const { startDate, endDate } = dateRange;
  
  // Both dates must be selected or neither
  if ((startDate && !endDate) || (!startDate && endDate)) {
    return {
      isValid: false,
      error: 'Both start and end dates must be selected, or neither should be selected.'
    };
  }
  
  // If both dates are selected, start date cannot be after end date
  if (startDate && endDate && startDate > endDate) {
    return {
      isValid: false,
      error: 'Start date cannot be after end date.'
    };
  }
  
  return { isValid: true, error: null };
};

// Build filters array from selected filter values
export const buildFilters = (filterSelections = {}) => {
  const filters = [];

  Object.entries(filterSelections).forEach(([filterKey, filterValues]) => {
    if (filterValues && filterValues.length > 0) {
      filters.push({
        member: filterKey,
        operator: "equals",
        values: filterValues
      });
    }
  });

  return filters;
};

// Fetch data with complete query parameters
export const fetchDashboardData = async (selectedFilters = {}, dateRange = null, advancedFilters = [], customConfig = null) => {
  try {
    // Build the query from selected filters
    const baseQuery = buildQuery(selectedFilters, dateRange);
    
    // Add advanced filters to the query
    if (advancedFilters && advancedFilters.length > 0) {
      const advancedFilterArray = advancedFilters
        .filter(filter => filter.member && filter.values && filter.values.length > 0)
        .map(filter => ({
          member: filter.member,
          operator: filter.operator,
          values: filter.values
        }));
      
      baseQuery.filters = [...baseQuery.filters, ...advancedFilterArray];
    }

    // Build the request body that will be sent
    const requestParams = {
      query: baseQuery
    };

    // Fetch table data with the built query
    const tableData = await fetchTableData(requestParams, customConfig);

    // Return both the table data and the request body for tracking
    return {
      ...tableData,
      requestBody: buildFullRequestBody(requestParams, customConfig)
    };
  } catch (error) {
    console.error('Failed to fetch dashboard data:', error);
    // Pass through API errors with their original structure
    throw error;
  }
};

// Helper function to build the complete request body as it would be sent to the API
const buildFullRequestBody = (queryParams, customConfig) => {
  // Use custom config if provided, otherwise use defaults
  const config = customConfig ? {
    clientId: customConfig.clientId || DEFAULT_CONFIG.clientId,
    user: {
      code: customConfig.userCode || DEFAULT_CONFIG.user.code
    }
  } : DEFAULT_CONFIG;

  const defaultParams = {
    view: customConfig?.viewType || "team",
    leadAccessDisabled: false
  };

  const defaultQuery = {
    query: {
      dimensions: [],
      measures: [],
      segments: [],
      filters: [],
      timeDimensions: [],
      order: {}
    }
  };

  return {
    ...config,
    params: {
      ...defaultParams,
      ...queryParams.params
    },
    query: {
      query: {
        ...defaultQuery.query,
        ...queryParams.query
      }
    }
  };
};

// Parse API response to extract table data
export const parseTableData = (apiResponse) => {
  if (!apiResponse || !apiResponse.body) {
    return { headers: [], rows: [] };
  }

  // Extract headers and rows from API response
  const { headers = [], rows = [] } = apiResponse.body;
  
  return {
    headers,
    rows
  };
};

// Parse meta API response to extract cube information
export const parseMetaData = (apiResponse) => {
  if (!apiResponse || !apiResponse.body || !apiResponse.body.cubes) {
    return [];
  }

  return apiResponse.body.cubes;
};

// Utility function to format date for API
export const formatDateForAPI = (date) => {
  return date.toISOString().split('T')[0];
};

// Default error handler for API calls
export const handleApiError = (error, context = 'API call') => {
  console.error(`${context} failed:`, error);
  
  if (error.name === 'TypeError' && error.message.includes('fetch')) {
    return new Error('Network error: Please check if the server is running');
  }
  
  if (error.message.includes('HTTP error')) {
    return new Error('Server error: Please try again later');
  }
  
  return new Error('An unexpected error occurred');
};

// Health check for API
export const checkApiHealth = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
    return response.ok;
  } catch (error) {
    console.error('API health check failed:', error);
    return false;
  }
};

export default {
  fetchMetaData,
  fetchTableData,
  fetchTableDataRaw,
  fetchDashboardData,
  buildQuery,
  buildFilters,
  parseTableData,
  parseMetaData,
  formatDateForAPI,
  handleApiError,
  checkApiHealth
};