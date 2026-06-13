'use strict';

/**
 * Builds the Acrobits Cloud Softphone provisioning XML for a user.
 *
 * Format reference: Acrobits provisioning documentation (UCaaS profile).
 * Transport is TLS/SRTP as required by Twilio Elastic SIP Trunking.
 */
function buildProvisioningXml(user) {
  const sipDomain = process.env.TWILIO_SIP_DOMAIN || 'sip.twilio.com';

  // Escape XML special chars in user-supplied strings
  const esc = (s) =>
    String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');

  return `<?xml version="1.0" encoding="UTF-8"?>
<account>
  <sip>
    <username>${esc(user.sip_username)}</username>
    <password>${esc(user.sip_password)}</password>
    <domain>${esc(sipDomain)}</domain>
    <proxy>${esc(sipDomain)}</proxy>
    <displayName>${esc(user.name)}</displayName>
    <port>5061</port>
    <transport>tls</transport>
    <allowReregistrationInBackground>true</allowReregistrationInBackground>
    <registerOnAdd>true</registerOnAdd>
    <reregistrationTimeout>600</reregistrationTimeout>
  </sip>
  <codecs>
    <codec name="pcmu" priority="0" enabled="true"/>
    <codec name="pcma" priority="1" enabled="true"/>
    <codec name="opus" priority="2" enabled="true"/>
    <codec name="g722" priority="3" enabled="true"/>
  </codecs>
  <encryption>
    <zrtp enabled="false"/>
    <srtp enabled="true"/>
  </encryption>
  <push>
    <enabled>true</enabled>
  </push>
  <callerId>
    <number>${esc(user.phone_number || '')}</number>
  </callerId>
  <presence>
    <enabled>false</enabled>
  </presence>
</account>`;
}

module.exports = { buildProvisioningXml };
