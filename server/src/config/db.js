import mongoose from "mongoose";

export async function connectDatabase(uri) {
  if (!uri) throw new Error("MongoDB connection URI is missing");
  mongoose.set("strictQuery", true);
  await mongoose.connect(uri);
}

