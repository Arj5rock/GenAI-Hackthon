const express = require('express');
const router = express.Router();
const axios = require('axios');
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

// OSINT Proxy endpoint to bypass CORS
router.get('/osint-proxy', async (req, res) => {
  const { term, type = 'mobile' } = req.query;
  if (!term) return res.status(400).json({ message: 'term query parameter required' });

  try {
    const targetUrl = `https://zionix.rf.gd/land.php`;

    // Mimic a real browser request exactly
    const response = await axios.get(targetUrl, {
      responseType: 'text', // Force text to handle mixed HTML/JSON responses
      params: {
        type,
        term
      },
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
        'Referer': 'https://zionix.rf.gd/',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1'
      }
    });

    let rawText = response.data;
    let responseData = null;

    // Helper to extract JSON by matching braces
    const extractJsonFromText = (text) => {
      const anchor = '{"header"';
      const startIndex = text.indexOf(anchor);
      if (startIndex === -1) return null;

      let braceCount = 0;
      let inString = false;
      let escape = false;

      for (let i = startIndex; i < text.length; i++) {
        const char = text[i];
        if (escape) { escape = false; continue; }
        if (char === '\\') { escape = true; continue; }
        if (char === '"') { inString = !inString; continue; }

        if (!inString) {
          if (char === '{') braceCount++;
          else if (char === '}') {
            braceCount--;
            if (braceCount === 0) {
              try {
                return JSON.parse(text.substring(startIndex, i + 1));
              } catch (e) { console.error('Parse error during extraction:', e); return null; }
            }
          }
        }
      }
      return null;
    };

    // 1. Try Direct Parse
    try {
      if (typeof rawText === 'object') {
        responseData = rawText;
      } else {
        responseData = JSON.parse(rawText);
      }
    } catch (e) {
      // 2. Try Robust Extraction
      // console.log('Direct parse failed, trying extraction...');
      responseData = extractJsonFromText(rawText);

      if (!responseData) {
        console.error('JSON Extraction Failed. Raw Preview:', typeof rawText === 'string' ? rawText.substring(0, 200) : rawText);
        // Return structure that frontend handles gracefully (or at least debugging info)
        responseData = {
          error: 'Failed to parse JSON',
          raw_preview: typeof rawText === 'string' ? rawText.substring(0, 500) : 'Not string'
        };
      }
    }

    res.json(responseData);
  } catch (err) {
    console.error('OSINT proxy failed:', err.message);
    if (err.response) {
      console.error('Upstream Response Status:', err.response.status);
      console.error('Upstream Response Data:', err.response.data);
      // Pass the upstream status code to the frontend
      return res.status(err.response.status).json({
        message: 'Upstream API error',
        error: err.message,
        data: err.response.data
      });
    }
    // Network errors or other issues
    res.status(500).json({ message: 'OSINT lookup failed', error: err.message });
  }
});

module.exports = router;
