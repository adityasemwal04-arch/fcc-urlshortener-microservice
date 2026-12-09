require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();

// Basic Configuration
const port = process.env.PORT || 3000;

app.use(cors());

app.use('/public', express.static(`${process.cwd()}/public`));

app.get('/', function(req, res) {
  res.sendFile(process.cwd() + '/views/index.html');
});

// Your first API endpoint
app.get('/api/hello', function(req, res) {
  res.json({ greeting: 'hello API' });
});

const dns = require('dns');

// Middleware to parse HTML <form> submissions (req.body.url) and JSON
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// Simple in-memory store: [ "https://freeCodeCamp.org", ... ]
const urlDatabase = [];

// POST /api/shorturl -> validate URL, save it, return short_url ID
app.post('/api/shorturl', function (req, res) {
  const originalUrl = req.body.url;

  let parsedUrl;
  try {
    parsedUrl = new URL(originalUrl);
  } catch (err) {
    return res.json({ error: 'invalid url' });
  }

  if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
    return res.json({ error: 'invalid url' });
  }

  // Verify the domain actually exists via DNS
  dns.lookup(parsedUrl.hostname, function (err) {
    if (err) {
      return res.json({ error: 'invalid url' });
    }

    let shortUrl = urlDatabase.indexOf(originalUrl) + 1;
    if (shortUrl === 0) {
      urlDatabase.push(originalUrl);
      shortUrl = urlDatabase.length;
    }

    return res.json({
      original_url: originalUrl,
      short_url: shortUrl
    });
  });
});

// GET /api/shorturl/:short_url -> look up ID and redirect browser
app.get('/api/shorturl/:short_url', function (req, res) {
  const id = Number(req.params.short_url);
  const originalUrl = urlDatabase[id - 1];

  if (!originalUrl) {
    return res.json({ error: 'No short URL found for the given input' });
  }

  return res.redirect(originalUrl);
});

app.listen(port, function() {
  console.log(`Listening on port ${port}`);
});
