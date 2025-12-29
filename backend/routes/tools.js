const express = require('express');
const router = express.Router();
const whois = require('whois');
const auth = require('../middleware/auth');

// Parse WHOIS response text into an object
const parseWhoisResponse = (text) => {
  const lines = text.split('\n');
  const result = { raw: text };
  const keyMap = {
    'domain name': 'domain',
    'registrar': 'registrar',
    'created date': 'creationDate',
    'creation date': 'creationDate',
    'expiration date': 'expiryDate',
    'expiry date': 'expiryDate',
    'registry expiry date': 'expiryDate',
    'name server': 'nameServers',
    'nameserver': 'nameServers',
  };

  lines.forEach(line => {
    const colonIdx = line.indexOf(':');
    if (colonIdx > -1) {
      const key = line.substring(0, colonIdx).toLowerCase().trim();
      const value = line.substring(colonIdx + 1).trim();
      
      if (keyMap[key]) {
        const mappedKey = keyMap[key];
        if (mappedKey === 'nameServers') {
          if (!result[mappedKey]) result[mappedKey] = [];
          result[mappedKey].push(value);
        } else if (value) {
          result[mappedKey] = value;
        }
      }
    }
  });

  // Clean up nameServers - remove duplicates
  if (result.nameServers) {
    result.nameServers = [...new Set(result.nameServers)].filter(ns => ns && ns.length > 0);
  }

  return result;
};

// Public whois endpoint (rate-limit on frontend recommended)
router.get('/whois', auth, async (req, res) => {
  const { domain } = req.query;
  if (!domain) return res.status(400).json({ message: 'domain query parameter required' });

  try {
    const whoisData = await whois.lookup(domain);
    const parsed = parseWhoisResponse(whoisData);
    res.json({ domain, whois: parsed });
  } catch (err) {
    console.error('WHOIS lookup failed for', domain, err.message);
    res.status(500).json({ message: 'WHOIS lookup failed', error: err.message });
  }
});

module.exports = router;
