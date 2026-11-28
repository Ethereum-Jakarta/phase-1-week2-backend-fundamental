// import modul require
const http = require('http');
const fs = require('fs').promises;
const path = require('path');
const os = require('os');

// buat server HTTP
const server = http.createServer(async (req, res) => {
  try {
    // logging FIRST (side-effect only)
    await logMessage(req);

    // response logic (ONLY HERE)
    if (req.url === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end('<h1>Welcome to the Logger Server</h1>');
      return;
    }

    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('404 Not Found');
    
  } catch (error) {
    if (!res.headersSent) {
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end('500 Internal Server Error');
    }
  }
});

// listen server di port 3000
server.listen(3000, () => {
  console.log('Server is running at http://localhost:3000');
});

// build function logging
async function logMessage(req) {
    const timestamp = new Date().toISOString();
    const logData = `[${timestamp}] ${req.method} ${req.url} FROM ${req.socket.remoteAddress}\n`;

    const logPath = path.join(__dirname, 'request.log');

    try {
        await fs.appendFile(logPath, logData);
    } catch (err) {
        console.error('Error writing to log file', err);
    }
}
