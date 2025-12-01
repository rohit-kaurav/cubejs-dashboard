import React, { useState } from 'react';
import { XMarkIcon, ChevronLeftIcon, ChevronRightIcon, InformationCircleIcon } from '@heroicons/react/24/outline';

const InfoOverlay = ({ isOpen, onClose }) => {
  const [currentSlide, setCurrentSlide] = useState(0);

  // Information slides data
  const slides = [
    {
      id: 1,
      title: 'API Endpoint Documentation',
      content: {
        endpoint: 'POST /cubejs-api/v1/load',
        baseUrl: 'http://localhost:4000',
        auth: 'Bearer Token required in Authorization header',
        headers: [
          { name: 'Content-Type', value: 'application/json', description: 'Required for JSON payload' },
          { name: 'Authorization', value: 'Bearer <your-jwt-token>', description: 'Bearer token for auth' }
        ],
        samplePayload: {
          query: {
            dimensions: [
              "hdfcme_users.code",
              "hdfcme_users.name"
            ],
            measures: [
              "hdfcme_leads.count"
            ],
            filters: [
              {
                member: "hdfcme_leads.count",
                operator: "gt",
                values: [1]
              }
            ],
            timeDimensions: [
              {
                dimension: "hdfcme_leads.lastUpdateDate",
                dateRange: ["2022-01-01", "2023-07-31"],
                granularity: "month"
              }
            ],
            order: {
              "hdfcme_leads.count": "desc"
            }
          }
        }
      },
      type: 'endpoint'
    },
    {
      id: 2,
      title: 'JWT Token Payload',
      content: {
        tokenPayload: {
          user: 'user',
          client_id: 'clientId',
          params: 'params',
          iss: 'ISSUER_ID', // registered service ID',
          request_id: '{{generated request ID}}'
        }
      },
      type: 'jwt'
    },
    {
      id: 3,
      title: 'Limitations Observed with Cube Schema Querying',
      content: [
        'Supported data types for cubejs schema - string, number, boolean, time, geo',
        'Exact match query over array fields not possible, matches the substring if the array includes string elements',
        'Array of objects querying not possible schema parses it as string',
        'Nested objects querying not possible since schema parses it as string',
        'Row level security ie filter application over nested objects not possible as schema limitation mentioned above',
        'Dynamic member-level security can be done but cubejs recompiling data models for every request might not be efficient (area to explore i.e level of inefficiency)'
      ],
      type: 'limitations'
    }
  ];

  // Navigation functions
  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goToSlide = (index) => {
    setCurrentSlide(index);
  };

  // Get icon color based on slide type
  const getTypeColor = (type) => {
    switch (type) {
      case 'endpoint':
        return 'text-purple-600 bg-purple-100';
      case 'jwt':
        return 'text-indigo-600 bg-indigo-100';
      case 'limitations':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getTypeBorder = (type) => {
    switch (type) {
      case 'endpoint':
        return 'border-purple-200';
      case 'jwt':
        return 'border-indigo-200';
      case 'limitations':
        return 'border-red-200';
      default:
        return 'border-gray-200';
    }
  };

  // Render slide content based on type
  const renderSlideContent = (slideData) => {
    if (slideData.type === 'endpoint') {
      return (
        <div className="space-y-6">
          {/* Endpoint Info */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="font-semibold text-gray-900 mb-2">Endpoint</h4>
            <div className="font-mono text-sm bg-black text-green-400 p-2 rounded">
              {slideData.content.endpoint}
            </div>
            <p className="text-sm text-gray-600 mt-1">Base URL: {slideData.content.baseUrl}</p>
          </div>

          {/* Authentication */}
          <div className="bg-blue-50 rounded-lg p-4">
            <h4 className="font-semibold text-gray-900 mb-2">🔐 Authentication</h4>
            <p className="text-sm text-gray-700">{slideData.content.auth}</p>
            <div className="font-mono text-sm bg-gray-800 text-white p-2 rounded mt-2">
              Authorization: Bearer &lt;your-jwt-token&gt;
            </div>
          </div>

          {/* Request Headers */}
          <div className="bg-green-50 rounded-lg p-4">
            <h4 className="font-semibold text-gray-900 mb-2">📥 Request Headers</h4>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-3 py-2 text-left font-medium text-gray-900">Header</th>
                    <th className="px-3 py-2 text-left font-medium text-gray-900">Value</th>
                    <th className="px-3 py-2 text-left font-medium text-gray-900">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {slideData.content.headers.map((header, index) => (
                    <tr key={index}>
                      <td className="px-3 py-2 font-mono text-gray-900">{header.name}</td>
                      <td className="px-3 py-2 font-mono text-gray-700">{header.value}</td>
                      <td className="px-3 py-2 text-gray-600">{header.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Sample Payload */}
          <div className="bg-yellow-50 rounded-lg p-4">
            <h4 className="font-semibold text-gray-900 mb-2">📝 Request Body</h4>
            <p className="text-sm text-gray-600 mb-2">Sample JSON Payload:</p>
            <pre className="bg-gray-900 text-green-400 p-4 rounded text-xs overflow-x-auto">
{JSON.stringify(slideData.content.samplePayload, null, 2)}
            </pre>
          </div>
        </div>
      );
    }

    if (slideData.type === 'jwt') {
      return (
        <div className="space-y-4">
          <div className="bg-indigo-50 rounded-lg p-4">
            <p className="text-sm text-gray-600 mb-4">JWT Token Payload Structure:</p>
            <pre className="bg-gray-900 text-green-400 p-4 rounded text-sm overflow-x-auto">
{JSON.stringify(slideData.content.tokenPayload, null, 2)}
            </pre>
          </div>
        </div>
      );
    }

    // Default rendering for limitations and other types
    return (
      <div className="space-y-4">
        <ul className="space-y-3">
          {slideData.content.map((item, index) => (
            <li key={index} className="flex items-start gap-3">
              <div className={`flex-shrink-0 w-2 h-2 rounded-full mt-2 ${
                slideData.type === 'limitations' ? 'bg-red-500' : 'bg-gray-500'
              }`}></div>
              <span className="text-gray-700 leading-relaxed">{item}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  };

  if (!isOpen) return null;

  const currentSlideData = slides[currentSlide];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col m-4">
        {/* Header */}
        <div className="flex justify-end p-6 border-b border-gray-200">
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className={`border-2 rounded-lg p-6 ${getTypeBorder(currentSlideData.type)}`}>
            {/* Slide Title */}
            <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">
              {currentSlideData.title}
            </h3>

            {/* Slide Content */}
            {renderSlideContent(currentSlideData)}
          </div>
        </div>

        {/* Footer with Navigation */}
        <div className="flex items-center justify-between p-6 border-t border-gray-200">
          {/* Slide Indicators */}
          <div className="flex gap-2">
            {slides.map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className={`w-3 h-3 rounded-full transition-colors ${
                  index === currentSlide 
                    ? 'bg-blue-600' 
                    : 'bg-gray-300 hover:bg-gray-400'
                }`}
                title={`Go to slide ${index + 1}`}
              />
            ))}
          </div>

          {/* Navigation Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={prevSlide}
              disabled={currentSlide === 0}
              className="flex items-center gap-1 px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeftIcon className="h-4 w-4" />
              Previous
            </button>
            
            <span className="text-sm text-gray-500 mx-3">
              {currentSlide + 1} / {slides.length}
            </span>
            
            <button
              onClick={nextSlide}
              disabled={currentSlide === slides.length - 1}
              className="flex items-center gap-1 px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Next
              <ChevronRightIcon className="h-4 w-4" />
            </button>
          </div>

          {/* Close Button */}
          <button
            onClick={onClose}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default InfoOverlay;