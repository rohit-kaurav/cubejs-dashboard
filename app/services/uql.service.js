const request = require('request');
const jwt = require('jsonwebtoken');
const _ = require('lodash');
const { v4: uuidv4 } = require('uuid');

const config = {
  host: process.env.UQL_HOST || 'http://localhost',
  port: process.env.UQL_PORT || 4000,
  issuer_secret: process.env.ISSUER_SECRET || 'secret'
};
const UserRecord = require('../classes/UserRecord');

const UQL_URL = `${config.host}:${config.port}`;
const ISSUER_SECRET = config.issuer_secret;
const ISSUER_ID = "lms-service";

/**
 * Generates a UUID v4 string to be used as request_id.
 * @returns {string}
 */
const generateRequestId = () => uuidv4();

/**
 * 
 * @param {{
 *    user: UserRecord,
 *    clientId: string
 * }} params
 * @returns 
 */
const generateToken = ({
  user,
  clientId,
  params,
  issuer
}) => {
  const payload = {
    user_id: user?.code,
    user: user,
    client_id: clientId,
    params: params,
    iss: issuer ?? ISSUER_ID,
    request_id: generateRequestId(),
  };

  return "Bearer " + jwt.sign(payload, ISSUER_SECRET);
};

const makeHTTPCallUQL = async (options) => {
  const {
    url,
    method,
    body,
    headers = {},
    timeout = 5000,
  } = options;

  console.log("makeHTTPCallUQL: " + url);

  return new Promise((resolve, reject) => {
    let startTime = _.now();
    const bodyJsonString = body ? body : {};
    request({
      url: url,
      method: method || 'GET',
      timeout: timeout ? timeout : 50000,
      headers: _.merge(headers, {
        "content-type": "application/json",
      }),
      qs: method == 'GET' ? bodyJsonString : '',
      body: method == 'GET' ? '' : bodyJsonString
    }, (error, response, body) => {
      let endTime = _.now();
      console.log("makeHTTPCallUQL: " + url + " total time taken in sec: " + (endTime - startTime) / 1000);

      if (error || (response.statusCode < 200 || response.statusCode > 299)) {
        console.error("makeHTTPCallUQL: ERR ", error);
        return reject({
          error: error,
          message: typeof body == 'string' ? JSON.parse(body) : 'Unknown error',
        });
      } else {
        return resolve(body);
      }
    });
  })
};

/**
 * @param {{
 *    clientId: string,
 *    user: UserRecord,
 *    params: object,
 *    query: object
 * }}
 **/
const fetchDataFromUQL = async ({ clientId, user, params, query, issuer }) => {
  try {
    const token = generateToken({
      user,
      clientId,
      params,
      issuer
    });
    const url = `${UQL_URL}/cubejs-api/v1/load`;

    const options = {
      url: url,
      headers: {
        'Authorization': token,
      },
      body: JSON.stringify(query),
      method: 'POST',
    };

    const response = await makeHTTPCallUQL(options);

    return JSON.parse(response);
  } catch (error) {
    console.error("fetchDataFromUQL: ERR", error);
    throw error;
  }
};

/**
 * @param {{
 *    clientId: string,
 *    user: UserRecord,
 *    params: object,
 * }}
 **/
const fetchCubesMetaFromUQL = async ({ clientId, user, params, issuer }) => {
  try {
    const token = generateToken({
      user,
      clientId,
      params,
      issuer
    });
    const url = `${UQL_URL}/cubejs-api/v1/meta`;

    const options = {
      url: url,
      headers: {
        'Authorization': token,
      },
      method: 'GET',
    };

    const response = await makeHTTPCallUQL(options);

    return JSON.parse(response);
  } catch (error) {
    console.error("fetchCubesMetaFromUQL: ERR", error);
    throw error;
  }
};

module.exports = {
  fetchDataFromUQL,
  fetchCubesMetaFromUQL,
};