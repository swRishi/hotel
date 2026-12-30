// Saves every record to backups/<date>.json:  npm run backup
// The file holds guest details. Keep it private and never commit it.
import mongoose from "mongoose";
import { mkdir, writeFile } from "node:fs/promises";

await mongoose.connect(process.env.MONGO_URI);
const { EJSON } = mongoose.mongo.BSON;
const data = {};
for (const { name } of await mongoose.connection.db.listCollections().toArray()) {
  data[name] = await mongoose.connection.db.collection(name).find().toArray();
}
await mkdir("backups", { recursive: true });
const file = `backups/${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
await writeFile(file, EJSON.stringify(data, null, 2));
console.log(`Saved ${file}:`, Object.entries(data).map(([k, v]) => `${k} ${v.length}`).join(", "));
await mongoose.disconnect();
