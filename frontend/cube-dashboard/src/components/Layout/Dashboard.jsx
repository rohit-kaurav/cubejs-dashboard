import React from 'react';
import Sidebar from './Sidebar';
import Header from './Header';

const Dashboard = ({ children, headers = [], data = [], onFiltersChange }) => {
  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <Sidebar 
        headers={headers}
        data={data}
        onFiltersChange={onFiltersChange}
      />
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <Header />
        
        {/* Main Content Area */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-6">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;