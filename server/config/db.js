import mongoose from "mongoose";
import { env } from "./env.js";
import "../models/index.js"; // registers every model

export default async function connectDB() {
  await mongoose.connect(env.mongoUri);
  console.log('MongoDB connected successfully');

  await Promise.all(
    Object.values(mongoose.models).map((model) => model.init()),
  );
  console.log("Database indexes ready");
}
