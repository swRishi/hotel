// Works out how many rooms are still free on the busiest night of a stay.
// Dates are "YYYY-MM-DD", so they can be compared as text. The check-out day is free again.
export function roomsFree(total, confirmed, stay) {
  const others = confirmed.filter(
    (b) => String(b._id) !== String(stay._id) && b.checkIn < stay.checkOut && b.checkOut > stay.checkIn,
  );
  // The number of taken rooms can only rise on a day when somebody arrives
  const days = [stay.checkIn, ...others.map((b) => b.checkIn).filter((day) => day > stay.checkIn)];
  const taken = days.map((day) =>
    others.filter((b) => b.checkIn <= day && b.checkOut > day).reduce((sum, b) => sum + b.rooms, 0));
  return total - Math.max(...taken);
}

// One entry for each day of a month, for the calendar in the staff panel.
export function monthOfRooms(total, bookings, month) {
  const days = new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5)), 0)).getUTCDate();
  return Array.from({ length: days }, (_, i) => {
    const day = `${month}-${String(i + 1).padStart(2, "0")}`;
    const tonight = bookings.filter((b) => b.checkIn <= day && b.checkOut > day);
    const taken = tonight.filter((b) => b.status === "confirmed").reduce((sum, b) => sum + b.rooms, 0);
    return { day, free: total - taken, stays: tonight.map(({ reference, name, phone, rooms, guests, status, checkIn, checkOut }) => ({ reference, name, phone, rooms, guests, status, checkIn, checkOut })) };
  });
}
