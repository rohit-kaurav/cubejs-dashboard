import React from 'react';
import { CogIcon, InformationCircleIcon } from '@heroicons/react/24/outline';

const Header = ({ apiConfig = {}, onApiConfigChange, onOpenInfoOverlay }) => {
  // Handle API config changes
  const handleApiConfigChange = (field, value) => {
    const newConfig = {
      ...apiConfig,
      [field]: value
    };
    onApiConfigChange(newConfig);
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        {/* Left side - Title */}
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Data Explorer Dashboard</h1>
          <p className="text-sm text-gray-500">Configure API settings and explore your cube data</p>
        </div>

        {/* Right side - API Configuration & Info */}
        <div className="flex items-center gap-4">
          {/* Info Button */}
          <button
            onClick={onOpenInfoOverlay}
            className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors"
            title="View cube dashboard information and limitations"
          >
            <InformationCircleIcon className="h-4 w-4" />
            Info
          </button>
          
          {/* Separator */}
          <div className="h-6 w-px bg-gray-300"></div>
          <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <CogIcon className="h-4 w-4" />
            <span>API Configuration</span>
          </div>
          
          {/* Client ID */}
          <div className="flex flex-col">
            <label className="text-xs font-medium text-gray-600 mb-1">Client ID</label>
            <input
              type="text"
              placeholder="hdfcme (default)"
              value={apiConfig.clientId || ''}
              onChange={(e) => handleApiConfigChange('clientId', e.target.value)}
              className="w-32 px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {/* User Code */}
          <div className="flex flex-col">
            <label className="text-xs font-medium text-gray-600 mb-1">User Code</label>
            <input
              type="text"
              placeholder="100 (default)"
              value={apiConfig.userCode || ''}
              onChange={(e) => handleApiConfigChange('userCode', e.target.value)}
              className="w-24 px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {/* View Type */}
          <div className="flex flex-col">
            <label className="text-xs font-medium text-gray-600 mb-1">View Type</label>
            <select
              value={apiConfig.viewType || 'team'}
              onChange={(e) => handleApiConfigChange('viewType', e.target.value)}
              className="w-20 px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="team">Team</option>
              <option value="self">Self</option>
            </select>
          </div>

          {/* Config Status */}
          {(apiConfig.clientId || apiConfig.userCode || (apiConfig.viewType && apiConfig.viewType !== 'team')) && (
            <div className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded border border-green-200">
              ✓ Custom
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;