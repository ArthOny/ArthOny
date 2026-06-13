'use strict';

let _client;

function getClient() {
  if (_client) return _client;
  const twilio = require('twilio');
  _client = twilio(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
  );
  return _client;
}

/**
 * Creates a SIP credential in the Twilio credential list for this user.
 * Returns the Twilio credential SID.
 */
async function createSipCredential(sipUsername, sipPassword) {
  const client = getClient();
  const cred = await client
    .sip.credentialLists(process.env.TWILIO_CREDENTIAL_LIST_SID)
    .credentials.create({ username: sipUsername, password: sipPassword });
  return cred.sid;
}

/**
 * Deletes a SIP credential from Twilio.
 */
async function deleteSipCredential(credentialSid) {
  const client = getClient();
  await client
    .sip.credentialLists(process.env.TWILIO_CREDENTIAL_LIST_SID)
    .credentials(credentialSid)
    .remove();
}

/**
 * Updates the password for an existing SIP credential.
 */
async function updateSipCredential(credentialSid, newPassword) {
  const client = getClient();
  await client
    .sip.credentialLists(process.env.TWILIO_CREDENTIAL_LIST_SID)
    .credentials(credentialSid)
    .update({ password: newPassword });
}

/**
 * Provisions a new phone number from Twilio into the account.
 * areaCode is optional (US/Canada only).
 */
async function buyPhoneNumber(countryCode = 'US', areaCode = null) {
  const client = getClient();
  const searchParams = { smsEnabled: false, voiceEnabled: true, limit: 1 };
  if (areaCode) searchParams.areaCode = areaCode;

  const available = await client
    .availablePhoneNumbers(countryCode)
    .local.list(searchParams);

  if (!available.length) throw new Error('No available numbers matching criteria');

  const incoming = await client.incomingPhoneNumbers.create({
    phoneNumber: available[0].phoneNumber,
    trunkSid: process.env.TWILIO_TRUNK_SID,
  });

  return { number: incoming.phoneNumber, sid: incoming.sid, friendlyName: incoming.friendlyName };
}

/**
 * Releases a phone number back to Twilio.
 */
async function releasePhoneNumber(twilioSid) {
  const client = getClient();
  await client.incomingPhoneNumbers(twilioSid).remove();
}

/**
 * Updates the trunk SID on an existing phone number.
 */
async function assignNumberToTrunk(twilioSid) {
  const client = getClient();
  await client.incomingPhoneNumbers(twilioSid).update({
    trunkSid: process.env.TWILIO_TRUNK_SID,
  });
}

module.exports = {
  createSipCredential,
  deleteSipCredential,
  updateSipCredential,
  buyPhoneNumber,
  releasePhoneNumber,
  assignNumberToTrunk,
};
