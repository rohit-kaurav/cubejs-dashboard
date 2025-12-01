import React, { useState, useRef } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';

const FilterRowComponent = ({ filter, availableMembers, onChange }) => {
  const [currentValue, setCurrentValue] = useState('');
  const inputRef = useRef(null);

  // Available operators
  const operators = [
    { value: 'equals', label: 'Equals' },
    { value: 'notEquals', label: 'Not Equals' },
    { value: 'gt', label: 'Greater Than' },
    { value: 'gte', label: 'Greater Than or Equal' },
    { value: 'lt', label: 'Less Than' },
    { value: 'lte', label: 'Less Than or Equal' },
    { value: 'contains', label: 'Contains' },
    { value: 'notContains', label: 'Not Contains' },
    { value: 'in', label: 'In' },
    { value: 'notIn', label: 'Not In' },
    { value: 'set', label: 'Set' },
    { value: 'notSet', label: 'Not Set' },
    { value: 'beforeDate', label: 'Before Date' },
    { value: 'inDateRange', label: 'In Date Range' },
    { value: 'notInDateRange', label: 'Not In Date Range' },
    { value: 'startsWith', label: 'Starts With' },
    { value: 'notStartsWith', label: 'Not Starts With' },
    { value: 'endsWith', label: 'Ends With' },
    { value: 'notEndsWith', label: 'Not Ends With' }
  ];

  // Handle member selection
  const handleMemberChange = (e) => {
    onChange({
      ...filter,
      member: e.target.value
    });
  };

  // Handle operator selection
  const handleOperatorChange = (e) => {
    onChange({
      ...filter,
      operator: e.target.value
    });
  };

  // Add value as chip
  const addValue = (value) => {
    if (value.trim() && !filter.values.includes(value.trim())) {
      onChange({
        ...filter,
        values: [...filter.values, value.trim()]
      });
    }
    setCurrentValue('');
    inputRef.current?.focus();
  };

  // Remove value chip
  const removeValue = (valueToRemove) => {
    onChange({
      ...filter,
      values: filter.values.filter(v => v !== valueToRemove)
    });
  };

  // Handle key press in value input
  const handleValueKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addValue(currentValue);
    }
  };

  // Handle value input blur
  const handleValueBlur = () => {
    if (currentValue.trim()) {
      addValue(currentValue);
    }
  };

  // Group available members by type
  const groupedMembers = availableMembers.reduce((groups, member) => {
    const type = member.type || 'other';
    if (!groups[type]) {
      groups[type] = [];
    }
    groups[type].push(member);
    return groups;
  }, {});

  return (
    <div className="border border-gray-200 rounded-md p-3 bg-white">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {/* Member Selection */}
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Member <span className="text-red-500">*</span>
          </label>
          <select
            value={filter.member}
            onChange={handleMemberChange}
            className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">Select member...</option>
            
            {/* Group by measures, dimensions, segments */}
            {Object.keys(groupedMembers).map(type => (
              <optgroup key={type} label={type.charAt(0).toUpperCase() + type.slice(1)}>
                {groupedMembers[type].map(member => (
                  <option key={member.name} value={member.name}>
                    {member.shortTitle || member.title || member.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        {/* Operator Selection */}
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Operator
          </label>
          <select
            value={filter.operator}
            onChange={handleOperatorChange}
            className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
          >
            {operators.map(op => (
              <option key={op.value} value={op.value}>
                {op.label}
              </option>
            ))}
          </select>
        </div>

        {/* Values Input */}
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Values
          </label>
          <div className="border border-gray-300 rounded-md p-1.5 min-h-[34px] focus-within:ring-1 focus-within:ring-blue-500 focus-within:border-blue-500">
            {/* Value Chips */}
            <div className="flex flex-wrap gap-1 mb-1">
              {filter.values.map((value, index) => (
                <span
                  key={index}
                  className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-blue-100 text-blue-800 text-xs rounded"
                >
                  {value}
                  <button
                    onClick={() => removeValue(value)}
                    className="text-blue-600 hover:text-blue-800"
                  >
                    <XMarkIcon className="h-2.5 w-2.5" />
                  </button>
                </span>
              ))}
            </div>
            
            {/* Input Field */}
            <input
              ref={inputRef}
              type="text"
              value={currentValue}
              onChange={(e) => setCurrentValue(e.target.value)}
              onKeyPress={handleValueKeyPress}
              onBlur={handleValueBlur}
              placeholder={filter.values.length === 0 ? "Enter value and press Enter..." : "Add another..."}
              className="w-full border-none outline-none text-xs"
            />
          </div>
          
          {/* Help Text */}
          <p className="text-xs text-gray-500 mt-0.5">
            Press Enter to add, × to remove
          </p>
        </div>
      </div>

      {/* Filter Preview */}
      {filter.member && filter.values.length > 0 && (
        <div className="mt-2 p-1.5 bg-gray-50 rounded text-xs text-gray-600">
          <strong>Preview:</strong> {filter.member} {filter.operator} [{filter.values.join(', ')}]
        </div>
      )}
    </div>
  );
};

export default FilterRowComponent;