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
