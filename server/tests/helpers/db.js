import crypto from "node:crypto";
import mongoose from "mongoose";
import "../../models/index.js";

export async function connectTestDb() {
  const dbName = `test_${crypto.randomBytes(6).toString("hex")}`;
  await mongoose.connect(process.env.MONGO_TEST_URI, { dbName });
  await Promise.all(
    Object.values(mongoose.models).map((model) => model.init()),
  );
}

export async function disconnectTestDb() {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
}
