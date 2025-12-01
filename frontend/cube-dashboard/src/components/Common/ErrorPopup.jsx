import React from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';

const ErrorPopup = ({ error, onClose }) => {
  if (!error) return null;

  const formatErrorMessage = (errorData) => {
    // If it's already a string, try to parse it as JSON
    if (typeof errorData === 'string') {
      try {
        const parsed = JSON.parse(errorData);
        return parsed;
      } catch {
        return { message: errorData };
      }
    }
    
    // If it's already an object, return as is
    if (typeof errorData === 'object' && errorData !== null) {
      return errorData;
    }
    
    // Fallback
    return { message: 'An unknown error occurred' };
  };

  const errorObj = formatErrorMessage(error);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-red-50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
              <svg className="w-5 h-5 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <h2 className="text-lg font-semibold text-red-900">Error</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-red-100 rounded-full transition-colors"
            aria-label="Close error popup"
          >
            <XMarkIcon className="h-5 w-5 text-red-600" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 overflow-y-auto max-h-[60vh]">
          {/* <div className="mb-4"> */}
            {/* <p className="text-sm text-gray-600 mb-3">
              The API request failed with the following error response:
            </p> */}
            
            {/* JSON Display */}
            {/* <div className="bg-gray-50 border border-gray-200 rounded-md p-4 overflow-x-auto">
              <pre className="text-sm text-gray-800 whitespace-pre-wrap break-words">
                {JSON.stringify(errorObj, null, 2)}
              </pre>
            </div> */}
          {/* </div> */}

          {/* Detailed Message - Handle nested message object with error */}
          {errorObj.message && typeof errorObj.message === 'object' && errorObj.message.error && (
            <div className="mt-3 p-3 bg-orange-50 border-l-4 border-orange-400 rounded">
              <h4 className="text-sm font-medium text-orange-800 mb-1">Message:</h4>
              <p className="text-sm text-orange-700">{errorObj.message.error}</p>
            </div>
          )}

          {/* Stack Trace - Handle nested message object with stack */}
          {errorObj.message && typeof errorObj.message === 'object' && errorObj.message.stack && (
            <div className="mt-3 p-3 bg-gray-50 border-l-4 border-gray-400 rounded">
              <h4 className="text-sm font-medium text-gray-800 mb-1">Stack Trace:</h4>
              <pre className="text-xs text-gray-600 whitespace-pre-wrap break-words max-h-32 overflow-y-auto">
                {errorObj.message.stack}
              </pre>
            </div>
          )}

          {/* Additional Error Details */}
          {errorObj.status && (
            <div className="mt-3 p-3 bg-yellow-50 border-l-4 border-yellow-400 rounded">
              <h4 className="text-sm font-medium text-yellow-800 mb-1">Status:</h4>
              <p className="text-sm text-yellow-700">{errorObj.status}</p>
            </div>
          )}

          {errorObj.code && (
            <div className="mt-3 p-3 bg-blue-50 border-l-4 border-blue-400 rounded">
              <h4 className="text-sm font-medium text-blue-800 mb-1">Error Code:</h4>
              <p className="text-sm text-blue-700">{errorObj.code}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-4 border-t border-gray-200 bg-gray-50">
          <button
            onClick={() => {
              navigator.clipboard.writeText(JSON.stringify(errorObj, null, 2));
            }}
            className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800 border border-gray-300 rounded hover:bg-gray-100 transition-colors"
          >
            Copy JSON
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ErrorPopup;