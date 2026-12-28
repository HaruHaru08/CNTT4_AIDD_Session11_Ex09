import {db} from './db.js';

export function listRooms(date) {
  const rooms = db.prepare('SELECT * FROM rooms ORDER BY id').all();
  if (!date) return rooms;

  const slotStmt = db.prepare(
    "SELECT start_time AS startTime, end_time AS endTime FROM bookings WHERE room_id = ? AND date = ? AND status = 'booked' ORDER BY start_time ASC",
  );
  return rooms.map((room) => ({...room, bookedSlots: slotStmt.all(room.id, date)}));
}
