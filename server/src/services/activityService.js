import Activity from "../models/Activity.js";

export async function logActivity({ userId, vulnerabilityId, action, details = {} }) {
  return Activity.create({ user: userId, vulnerability: vulnerabilityId, action, details });
}

export async function listActivities(vulnerabilityId) {
  const filter = vulnerabilityId ? { vulnerability: vulnerabilityId } : {};
  return Activity.find(filter)
    .populate("user", "name email role")
    .populate("vulnerability", "title severity status")
    .sort({ createdAt: -1 })
    .limit(200);
}
