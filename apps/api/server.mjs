import { createServer } from 'node:http';

const subjects = [
  ['204001', 'Christian Religious Studies'], ['204002', 'Geography'],
  ['301001', 'English Language'], ['402001', 'General Mathematics'],
  ['506002', 'Biology'], ['513001', 'Physics'], ['518001', 'Chemistry'],
  ['620002', 'Economics'], ['401001', 'Further Mathematics'],
  ['302001', 'Literature in English'], ['205001', 'Government'],
];

const server = createServer((request, response) => {
  response.setHeader('Content-Type', 'application/json; charset=utf-8');
  response.setHeader('Cache-Control', 'no-store');
  const path = new URL(request.url ?? '/', 'http://localhost').pathname;
  if (request.method === 'GET' && path === '/api/state') {
    response.writeHead(200);
    response.end(JSON.stringify({
      institution: { name: 'Demo Secondary School', location: 'Lagos State', session: '2025 / 2026' },
      module: { id: 'waec-cass', name: 'WAEC CASS', status: 'Practice mode' },
      subjects: subjects.map(([code, name]) => ({ code, name })),
    }));
    return;
  }
  if (request.method === 'GET' && path === '/api/health') {
    response.writeHead(200);
    response.end(JSON.stringify({ status: 'ok' }));
    return;
  }
  response.writeHead(404);
  response.end(JSON.stringify({ error: 'Route not found' }));
});

server.listen(3001, '0.0.0.0', () => {
  console.log('TrenMe API ready at http://localhost:3001');
});
