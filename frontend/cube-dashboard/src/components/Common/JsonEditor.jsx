import React, { useState, useEffect } from 'react';
import { PlayIcon, DocumentDuplicateIcon, EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';

const JsonEditor = ({
  currentFilters,
  dateRange,
  apiConfig,
  advancedFilters = [],
  lastExecutedRequest = null,
  onManualApiCall,
  className = ''
}) => {
  const [jsonContent, setJsonContent] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);
  const [jsonError, setJsonError] = useState('');
  const [useManualMode, setUseManualMode] = useState(false);

  // Build the complete request body based on current selections
  const buildRequestBody = () => {
    const defaultParams = {
      view: apiConfig.viewType || "team",
      leadAccessDisabled: false
    };

    const query = {
      dimensions: currentFilters.dimensions || [],
      measures: currentFilters.measures || [],
      segments: currentFilters.segments || [],
      filters: (advancedFilters || []).map(filter => ({
        member: filter.member,
        operator: filter.operator,
        values: filter.values
      })),
      timeDimensions: [],
      order: {}
    };

    // Add date range filter if valid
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

    const config = {
      clientId: apiConfig.clientId || "hdfcme",
      user: {
        code: apiConfig.userCode || "100"
      }
    };

    return {
      ...config,
      params: defaultParams,
      query: {
        query: query
      }
    };
  };

  // Update JSON content based on mode and last executed request
  useEffect(() => {
    if (!useManualMode) {
      if (lastExecutedRequest) {
        // Show the last executed request if available
        setJsonContent(JSON.stringify(lastExecutedRequest, null, 2));
      } else {
        // Fallback to auto-generated from current selections if no last request
        const requestBody = buildRequestBody();
        setJsonContent(JSON.stringify(requestBody, null, 2));
      }
      setJsonError('');
    }
  }, [currentFilters, dateRange, apiConfig, advancedFilters, lastExecutedRequest, useManualMode]);

  // Handle JSON content changes
  const handleJsonChange = (e) => {
    const newContent = e.target.value;
    setJsonContent(newContent);
    
    // Validate JSON
    try {
      JSON.parse(newContent);
      setJsonError('');
    } catch (error) {
      setJsonError(`Invalid JSON: ${error.message}`);
    }
  };

  // Handle manual API call
  const handleManualApiCall = () => {
    try {
      const parsedJson = JSON.parse(jsonContent);
      onManualApiCall(parsedJson);
    } catch (error) {
      setJsonError(`Invalid JSON: ${error.message}`);
    }
  };

  // Copy to clipboard
  const copyToClipboard = () => {
    navigator.clipboard.writeText(jsonContent);
  };

  // Toggle manual mode
  const toggleManualMode = () => {
    setUseManualMode(!useManualMode);
    if (useManualMode) {
      // Switching back to auto mode - show last executed request or generate from current selections
      if (lastExecutedRequest) {
        setJsonContent(JSON.stringify(lastExecutedRequest, null, 2));
      } else {
        const requestBody = buildRequestBody();
        setJsonContent(JSON.stringify(requestBody, null, 2));
      }
      setJsonError('');
    }
  };

  return (
    <div className={`bg-white rounded-lg shadow-sm border border-gray-200 ${className}`}>
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="flex items-center gap-2 text-lg font-medium text-gray-900 hover:text-blue-600"
            >
              {isExpanded ? (
                <EyeSlashIcon className="h-5 w-5" />
              ) : (
                <EyeIcon className="h-5 w-5" />
              )}
              API Request Editor
            </button>
            <div className="flex items-center gap-2">
              <button
                onClick={toggleManualMode}
                className={`px-3 py-1 text-xs rounded-full border transition-colors ${
                  useManualMode
                    ? 'bg-orange-100 text-orange-800 border-orange-200'
                    : 'bg-green-100 text-green-800 border-green-200'
                }`}
              >
                {useManualMode ? 'Manual Mode' : 'Auto Mode'}
              </button>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {isExpanded && (
              <>
                <button
                  onClick={copyToClipboard}
                  className="flex items-center gap-1 px-3 py-1 text-xs bg-gray-100 text-gray-700 border border-gray-300 rounded hover:bg-gray-200"
                  title="Copy to clipboard"
                >
                  <DocumentDuplicateIcon className="h-3 w-3" />
                  Copy
                </button>
                <button
                  onClick={handleManualApiCall}
                  disabled={!!jsonError}
                  className="flex items-center gap-1 px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Execute manual API call"
                >
                  <PlayIcon className="h-3 w-3" />
                  Execute
                </button>
              </>
            )}
          </div>
        </div>
        
        {!isExpanded && (
          <p className="text-sm text-gray-600 mt-1">
            {useManualMode ? 'Manual JSON editing mode' : 'Auto-generated from current selections'} - Click to expand
          </p>
        )}
      </div>

      {/* Content */}
      {isExpanded && (
        <div className="p-6">
          <div className="space-y-4">
            {/* Mode Information */}
            <div className={`p-3 rounded-lg text-sm ${
              useManualMode 
                ? 'bg-orange-50 border border-orange-200 text-orange-800'
                : 'bg-green-50 border border-green-200 text-green-800'
            }`}>
              {useManualMode ? (
                <>
                  <strong>Manual Mode:</strong> You can edit the JSON directly. Changes won't be overwritten by filter selections.
                </>
              ) : (
                <>
                  <strong>Auto Mode:</strong> {lastExecutedRequest ? 'Showing the last executed API request.' : 'JSON is automatically generated from your filter selections and API configuration.'}
                </>
              )}
            </div>

            {/* JSON Error */}
            {jsonError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800">
                <strong>JSON Error:</strong> {jsonError}
              </div>
            )}

            {/* JSON Editor */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Request Body (JSON)
              </label>
              <textarea
                value={jsonContent}
                onChange={handleJsonChange}
                rows={20}
                className="w-full px-3 py-2 text-sm font-mono border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 resize-vertical"
                placeholder="JSON request body will appear here..."
                readOnly={!useManualMode}
              />
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-between pt-4 border-t border-gray-200">
              <div className="text-sm text-gray-600">
                {useManualMode ? (
                  'Edit the JSON above and click Execute to send a custom API request'
                ) : lastExecutedRequest ? (
                  'This JSON shows the last executed API request'
                ) : (
                  'This JSON is auto-generated based on your current filter selections'
                )}
              </div>
              
              <div className="flex gap-2">
                <button
                  onClick={copyToClipboard}
                  className="px-4 py-2 text-sm bg-gray-100 text-gray-700 border border-gray-300 rounded hover:bg-gray-200"
                >
                  Copy JSON
                </button>
                <button
                  onClick={handleManualApiCall}
                  disabled={!!jsonError}
                  className="px-4 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Execute Request
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default JsonEditor;