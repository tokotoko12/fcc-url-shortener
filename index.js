require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();
const bodyParser = require('body-parser');
const dns = require('dns');
const urlParser = require('url');
let urlDatabase = [];
let idCounter = 1;


// Basic Configuration
const port = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.urlencoded({ extended: false }));

app.use('/public', express.static(`${process.cwd()}/public`));

app.get('/', function (req, res) {
  res.sendFile(process.cwd() + '/views/index.html');
});

app.post('/api/shorturl', (req, res) => {
  let originalUrl = req.body.url;

  try {
    let parsedUrl = new URL(originalUrl);

    if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
      return res.json({ error: 'invalid url' });
    }

    dns.lookup(parsedUrl.hostname, (err) => {
      if (err) {
        return res.json({ error: 'invalid url' });
      } else {
        let shortUrl = idCounter++;
        urlDatabase.push({ short_url: shortUrl, original_url: originalUrl });
        res.json({ original_url: originalUrl, short_url: shortUrl });
      }
    });
  } catch (e) {
    return res.json({ error: 'invalid url' });
  }
});



app.get('/api/shorturl/:short', (req, res) => {
  let short = parseInt(req.params.short);
  let entry = urlDatabase.find(item => item.short_url === short);

  if (entry) {
    res.redirect(entry.original_url);
  } else {
    res.json({ error: 'No short URL found for the given input' });
  }
});



// Your first API endpoint
app.get('/api/hello', function (req, res) {
  res.json({ greeting: 'hello API' });
});




app.listen(port, function () {
  console.log(`Listening on port ${port}`);
});
