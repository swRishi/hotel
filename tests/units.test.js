import { test } from "node:test";
import assert from "node:assert/strict";
import { monthOfRooms, roomsFree } from "../lib/rooms.js";
import { visitorKey } from "../lib/visitor.js";
import { cleanPhone } from "../lib/phone.js";

const stay = (checkIn, checkOut, rooms, _id) => ({ checkIn, checkOut, rooms, _id });
test("free rooms are counted on the busiest night", () => {
  const taken = [stay("2027-01-01", "2027-01-03", 2, "a"), stay("2027-01-02", "2027-01-05", 2, "b"), stay("2027-01-05", "2027-01-06", 5, "c")];
  assert.equal(roomsFree(5, taken, stay("2027-01-01", "2027-01-05", 1, "x")), 1);
  assert.equal(roomsFree(5, taken, stay("2027-01-03", "2027-01-05", 1, "x")), 3);
  assert.equal(roomsFree(5, taken, taken[2]), 5);
  assert.equal(roomsFree(5, [], stay("2027-01-01", "2027-01-02", 1)), 5);
});

const visitor = (header, ip = "10.0.0.1") => visitorKey({ get: () => header, ip });
test("visitors are told apart", () => {
  assert.equal(visitor("203.0.113.7"), "203.0.113.7");
  assert.equal(visitor("not an address"), "10.0.0.1");
  assert.equal(visitor("2001:db8:1:2:aaaa::1"), visitor("2001:db8:1:2:bbbb:1:2:3"));
  assert.notEqual(visitor("2001:db8:1:2::1"), visitor("2001:db8:1:3::1"));
});

test("a calendar month has the right days, also in a leap year", () => {
  assert.equal(monthOfRooms(5, [], "2028-02").length, 29);
  assert.equal(monthOfRooms(5, [], "2027-02").length, 28);
  assert.equal(monthOfRooms(5, [], "2026-12").at(-1).day, "2026-12-31");
});

test("phone numbers are understood the way people type them", () => {
  for (const typed of ["9868299553", "986-829-9553", "(986) 829.9553", "९८६८२९९५५३", "09868299553"]) assert.equal(cleanPhone(typed), "9868299553", typed);
  for (const typed of ["+977 9868299553", "9779868299553", "00977-9868299553", "+९७७ ९८६८२९९५५३"]) assert.equal(cleanPhone(typed), "+9779868299553", typed);
  assert.equal(cleanPhone("+44 20 7946 0958"), "+442079460958");
});
