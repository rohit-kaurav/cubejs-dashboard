import React from 'react';

// Mock API response for cube-based structure
export const mockCubeResponse = {
  "status": "success",
  "body": {
    "cubes": [
      {
        "name": "hdfcme_leads",
        "type": "cube",
        "title": "HDFC ME Leads",
        "isVisible": true,
        "public": true,
        "connectedComponent": 1,
        "measures": [
          {
            "name": "hdfcme_leads.count",
            "title": "HDFC ME Leads Count",
            "shortTitle": "Count",
            "cumulativeTotal": false,
            "cumulative": false,
            "type": "number",
            "aggType": "count",
            "drillMembers": [],
            "drillMembersGrouped": {
              "measures": [],
              "dimensions": []
            },
            "isVisible": true,
            "public": true
          },
          {
            "name": "hdfcme_leads.total_leads",
            "title": "HDFC ME Leads Total Leads",
            "shortTitle": "Total Leads",
            "cumulativeTotal": false,
            "cumulative": false,
            "type": "number",
            "aggType": "count",
            "drillMembers": [],
            "drillMembersGrouped": {
              "measures": [],
              "dimensions": []
            },
            "isVisible": true,
            "public": true
          },
          {
            "name": "hdfcme_leads.average_value",
            "title": "HDFC ME Leads Average Value",
            "shortTitle": "Avg Value",
            "cumulativeTotal": false,
            "cumulative": false,
            "type": "number",
            "aggType": "avg",
            "drillMembers": [],
            "drillMembersGrouped": {
              "measures": [],
              "dimensions": []
            },
            "isVisible": true,
            "public": true
          }
        ],
        "dimensions": [
          {
            "name": "hdfcme_leads._id",
            "title": "HDFC ME Leads ID",
            "type": "string",
            "shortTitle": "ID",
            "suggestFilterValues": true,
            "isVisible": true,
            "public": true,
            "primaryKey": false
          },
          {
            "name": "hdfcme_leads.date",
            "title": "HDFC ME Leads Date",
            "type": "time",
            "shortTitle": "Date",
            "suggestFilterValues": true,
            "isVisible": true,
            "public": true,
            "primaryKey": false
          },
          {
            "name": "hdfcme_leads.serverDate",
            "title": "HDFC ME Leads Server Date",
            "type": "time",
            "shortTitle": "Server Date",
            "suggestFilterValues": true,
            "isVisible": true,
            "public": true,
            "primaryKey": false
          },
          {
            "name": "hdfcme_leads.status",
            "title": "HDFC ME Leads Status",
            "type": "string",
            "shortTitle": "Status",
            "suggestFilterValues": true,
            "isVisible": true,
            "public": true,
            "primaryKey": false
          },
          {
            "name": "hdfcme_leads.priority",
            "title": "HDFC ME Leads Priority",
            "type": "string",
            "shortTitle": "Priority",
            "suggestFilterValues": true,
            "isVisible": true,
            "public": true,
            "primaryKey": false
          }
        ],
        "segments": [
          {
            "name": "hdfcme_leads.high_value",
            "title": "High Value Leads",
            "shortTitle": "High Value",
            "isVisible": true,
            "public": true
          },
          {
            "name": "hdfcme_leads.recent_leads",
            "title": "Recent Leads",
            "shortTitle": "Recent",
            "isVisible": true,
            "public": true
          }
        ],
        "hierarchies": [],
        "folders": []
      },
      {
        "name": "hdfcme_users",
        "type": "cube",
        "title": "HDFC ME Users",
        "isVisible": true,
        "public": true,
        "connectedComponent": 1,
        "measures": [
          {
            "name": "hdfcme_users.count",
            "title": "HDFC ME Users Count",
            "shortTitle": "User Count",
            "cumulativeTotal": false,
            "cumulative": false,
            "type": "number",
            "aggType": "count",
            "drillMembers": [],
            "drillMembersGrouped": {
              "measures": [],
              "dimensions": []
            },
            "isVisible": true,
            "public": true
          }
        ],
        "dimensions": [
          {
            "name": "hdfcme_users.name",
            "title": "HDFC ME Users Name",
            "type": "string",
            "shortTitle": "Name",
            "suggestFilterValues": true,
            "isVisible": true,
            "public": true,
            "primaryKey": false
          },
          {
            "name": "hdfcme_users.code",
            "title": "HDFC ME Users Code",
            "type": "string",
            "shortTitle": "Code",
            "suggestFilterValues": true,
            "isVisible": true,
            "public": true,
            "primaryKey": false
          },
          {
            "name": "hdfcme_users.created_at",
            "title": "HDFC ME Users Created At",
            "type": "time",
            "shortTitle": "Created At",
            "suggestFilterValues": true,
            "isVisible": true,
            "public": true,
            "primaryKey": false
          }
        ],
        "segments": [],
        "hierarchies": [],
        "folders": []
      }
    ]
  }
};

// Get cubes data from mock response
export const getCubesData = () => mockCubeResponse.body.cubes;

// Filter cubes based on visibility
export const getVisibleCubes = () => {
  return getCubesData().filter(cube => cube.isVisible && cube.public);
};

// Get all measures from all cubes
export const getAllMeasures = () => {
  const cubes = getVisibleCubes();
  const allMeasures = [];
  
  cubes.forEach(cube => {
    cube.measures.forEach(measure => {
      if (measure.isVisible && measure.public) {
        allMeasures.push({
          ...measure,
          cubeName: cube.name,
          cubeTitle: cube.title
        });
      }
    });
  });
  
  return allMeasures;
};

// Get all dimensions from all cubes
export const getAllDimensions = () => {
  const cubes = getVisibleCubes();
  const allDimensions = [];
  
  cubes.forEach(cube => {
    cube.dimensions.forEach(dimension => {
      if (dimension.isVisible && dimension.public) {
        allDimensions.push({
          ...dimension,
          cubeName: cube.name,
          cubeTitle: cube.title
        });
      }
    });
  });
  
  return allDimensions;
};

// Get all segments from all cubes
export const getAllSegments = () => {
  const cubes = getVisibleCubes();
  const allSegments = [];
  
  cubes.forEach(cube => {
    cube.segments.forEach(segment => {
      if (segment.isVisible && segment.public) {
        allSegments.push({
          ...segment,
          cubeName: cube.name,
          cubeTitle: cube.title
        });
      }
    });
  });
  
  return allSegments;
};

// Get all time dimensions from all cubes
export const getAllTimeDimensions = () => {
  const cubes = getVisibleCubes();
  const allTimeDimensions = [];
  
  cubes.forEach(cube => {
    cube.dimensions.forEach(dimension => {
      if (dimension.isVisible && dimension.public && dimension.type === 'time') {
        allTimeDimensions.push({
          ...dimension,
          cubeName: cube.name,
          cubeTitle: cube.title
        });
      }
    });
  });
  
  return allTimeDimensions;
};

// Get type icon for different data types
export const getTypeIcon = (type) => {
  switch (type) {
    case 'number':
      return '🔢';
    case 'string':
      return '📝';
    case 'time':
      return '📅';
    default:
      return '📊';
  }
};

// Get aggregation type badge color
export const getAggTypeColor = (aggType) => {
  switch (aggType) {
    case 'count':
      return 'bg-blue-100 text-blue-800';
    case 'sum':
      return 'bg-green-100 text-green-800';
    case 'avg':
      return 'bg-yellow-100 text-yellow-800';
    case 'min':
      return 'bg-red-100 text-red-800';
    case 'max':
      return 'bg-purple-100 text-purple-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

export default mockCubeResponse;