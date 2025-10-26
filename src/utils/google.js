const { OAuth2Client } = require('google-auth-library');

let cachedClient;

const getClient = () => {
  if (cachedClient) return cachedClient;
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) throw new Error('GOOGLE_CLIENT_ID not configured');
  cachedClient = new OAuth2Client(clientId);
  return cachedClient;
};

/**
 * Verify a Google ID token and return payload
 * @param {string} idToken
 * @returns {Promise<import('google-auth-library').TokenPayload>}
 */
async function verifyGoogleIdToken(idToken) {
  const client = getClient();
  const ticket = await client.verifyIdToken({
    idToken,
    audience: process.env.GOOGLE_CLIENT_ID,
  });
  return ticket.getPayload();
}

module.exports = { verifyGoogleIdToken };
