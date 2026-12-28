import {createServer} from 'node:http';
import {cancelBooking, createBooking, listBookings} from './bookings.js';
import {readJsonBody, send, serveFrontend} from './http.js';
import {listRooms} from './rooms.js';

const port = Number(process.env.PORT) || 5191;

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');

  if (request.method === 'GET' && url.pathname === '/api/health') {
    return send(response, 200, {ok: true});
  }

  if (request.method === 'GET' && url.pathname === '/api/rooms') {
    return send(response, 200, listRooms(url.searchParams.get('date')));
  }

  if (request.method === 'GET' && url.pathname === '/api/bookings') {
    return send(response, 200, listBookings(url.searchParams.get('owner')));
  }

  if (request.method === 'POST' && url.pathname === '/api/bookings') {
    const payload = await readJsonBody(request);
    const result = createBooking(payload);
    return send(response, result.status, result.body);
  }

  const cancelMatch = url.pathname.match(/^\/api\/bookings\/(\d+)\/cancel$/);
  if ((request.method === 'PATCH' || request.method === 'POST') && cancelMatch) {
    const bookingId = Number(cancelMatch[1]);
    const parsed = await readJsonBody(request);
    const scope = parsed?.scope === 'following' ? 'following' : 'single';
    const result = cancelBooking(bookingId, scope);
    return send(response, result.status, result.body);
  }

  if (url.pathname.startsWith('/api/')) {
    return send(response, 404, {error: 'Không tìm thấy'});
  }

  if (request.method === 'GET' || request.method === 'HEAD') {
    try {
      return serveFrontend(request, response, url.pathname);
    } catch {
      response.writeHead(400, {'content-type': 'text/plain; charset=utf-8'});
      return response.end('Bad request');
    }
  }

  return send(response, 404, {error: 'Không tìm thấy'});
}).listen(port, () => console.log(`App listening on port ${port}`));
