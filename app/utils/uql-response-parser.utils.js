const { UQL_QUERY_TYPES } = require("../constants/uql-query.constants");

const getHeadersFromAnnotation = (annotationData, type = UQL_QUERY_TYPES.DIMENSION) => {
  if (!annotationData || !annotationData[type]) return [];

  return Object.keys(annotationData[type]).map((code) => ({
    code,
    name: annotationData[type][code].shortTitle || code,
  }));
};

/**
 * Extracts headers from the UQL response.
 * @param {Object} response - The JSON response object.
 * @returns {Array<{code: string, name: string}>}
 */
const extractHeadersFromResponse = (response) => {
  if (
    !response?.annotation?.dimensions &&
    !response?.annotation?.measures &&
    !response?.annotation?.segments &&
    !response?.annotation?.timeDimensions
  ) return [];

  const headers = [
    ...getHeadersFromAnnotation(response.annotation, UQL_QUERY_TYPES.DIMENSION),
    ...getHeadersFromAnnotation(response.annotation, UQL_QUERY_TYPES.MEASURE),
    ...getHeadersFromAnnotation(response.annotation, UQL_QUERY_TYPES.SEGMENT),
    ...getHeadersFromAnnotation(response.annotation, UQL_QUERY_TYPES.TIME_DIMENSION),
  ];

  return headers;
};

module.exports = { extractHeadersFromResponse };