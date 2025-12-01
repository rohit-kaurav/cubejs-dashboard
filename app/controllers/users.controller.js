const usersService = require('../services/users.service');
const uqlParserUtils = require('../utils/uql-response-parser.utils');

const getUserData = async (req, res) => {
  try {
    const { body } = req;

    const result = await usersService.getUserData({
      user: body.user, // Assuming user is set in the request object
      clientId: body.clientId, // Assuming clientId is set in the request object
      params: body.params, // "team" | "self"
      query: body.query, // Assuming query is sent in the request body
      issuer: body.issuer, // Assuming issuer is set in the request object
    });

    const response = {
      headers: uqlParserUtils.extractHeadersFromResponse(result),
      rows: result.data || [],
    };
    
    return res.status(200).json({
      status: 'success',
      body: response,
      raw: result,
    });
  } catch (error) {
    return res.status(500).json({ error: 'Unexpected error. Please check message', message: error?.message ?? error?.error });
  }
}

const getCubesMeta = async (req, res) => {
  try {
    const { body } = req;

    const result = await usersService.getCubesMeta({
      user: body.user, // Assuming user is set in the request object
      clientId: body.clientId, // Assuming clientId is set in the request object
      issuer: body.issuer, // Assuming issuer is set in the request object
    });
    
    return res.status(200).json({
      status: 'success',
      body: result,
    });
  } catch (error) {
    return res.status(500).json({ error: 'Unexpected error. Please check message', message: error?.message ?? error?.error });
  }
}

module.exports = {
  getUserData,
  getCubesMeta,
};