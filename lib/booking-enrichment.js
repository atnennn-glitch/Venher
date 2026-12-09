import { matchSmartContact } from '../public/contact-matching.js';
import { smartSenderSnapshot } from './smart-sender.js';

export async function reconcileBookingContacts(database, bookingId, snapshot) {
  snapshot ||= await smartSenderSnapshot();
  if (!snapshot.configured) return;

  const query = "SELECT id, revision, contact, email, telegram_username, instagram_username,"+
    " smart_sender_user_id, fbclid, smart_booking_profile FROM deals WHERE kind='booking'";
  const statement = bookingId ? database.prepare(query+' AND id=?').bind(bookingId) : database.prepare(query);
  const {results:bookings} = await statement.all();
  const updates = [];
  for (const booking of bookings) {
    const contact = matchSmartContact(booking,snapshot.contacts)?.contact;
    const {identifiers, ...profile} = contact||{};
    const next = contact ? JSON.stringify(profile) : '';
    if (next===booking.smart_booking_profile) continue;
    // Derived profile updates leave the user's revision intact. The comparison also
    // protects against concurrent updates based on a different version of the booking.
    updates.push(database.prepare(
      'UPDATE deals SET smart_booking_profile=? WHERE id=? AND revision=? AND smart_booking_profile=?'
    ).bind(next,booking.id,booking.revision,booking.smart_booking_profile));
  }
  for (let index=0; index<updates.length; index+=100) await database.batch(updates.slice(index,index+100));
}
