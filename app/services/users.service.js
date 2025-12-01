const { UserRecord } = require('../classes/UserRecord');
const { fetchDataFromUQL, fetchCubesMetaFromUQL } = require('./uql.service');

/**
 * 
 * @param {{
 *  user: UserRecord,
 *  clientId: string,
 *  query: object,
 *  params: object
 * }} params 
 * @returns 
 */
async function getUserData(params) {
  try {
    const payload = {
      clientId: params.clientId,
      user: params.user,
      params: params.params,
      query: params.query,
      issuer: params.issuer,
    }
    const result = await fetchDataFromUQL(payload);
    
    return result;
  } catch (error) {
    // Handle or log the error as needed
    console.error('getUserData: ERR ', error);
    throw error;
  }
}

/**
 * 
 * @param {{
 *  user: UserRecord,
 *  clientId: string
 * }} params 
 * @returns 
 */
async function getCubesMeta(params) {
  try {
    const payload = {
      clientId: params.clientId,
      user: params.user,
      issuer: params.issuer,
    }
    const result = await fetchCubesMetaFromUQL(payload);
    
    return result;
  } catch (error) {
    // Handle or log the error as needed
    console.error('getCubesMeta: ERR ', error);
    throw error;
  }
}

module.exports = {
  getUserData,
  getCubesMeta,
};