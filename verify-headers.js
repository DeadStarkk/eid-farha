import http from 'http';

/**
 * Quick check for asset cache headers.
 */
function checkHeaders(url) {
    http.get(url, (res) => {
        console.log(`URL: ${url}`);
        console.log(`Status: ${res.statusCode}`);
        console.log(`Cache-Control: ${res.headers['cache-control']}`);
        res.resume();
    }).on('error', (e) => {
        console.error(`Error: ${e.message}`);
    });
}

// Wait for server to start
setTimeout(() => {
    checkHeaders('http://localhost:3001/grandfather.webp');
    checkHeaders('http://localhost:3001/assets/responsive/grandfather-300w.webp');
    checkHeaders('http://localhost:3001/transition.mp4');
}, 2000);
