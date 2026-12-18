import User from "../models/User.js";
import Vulnerability from "../models/Vulnerability.js";

export async function listTeam() {
  const users = await User.find().sort({ name: 1 });
  const counts = await Vulnerability.aggregate([
    { $match: { assignee: { $ne: null } } },
    { $group: { _id: "$assignee", assigned: { $sum: 1 }, resolved: { $sum: { $cond: [{ $eq: ["$status", "Resolved"] }, 1, 0] } } } }
  ]);
  const countMap = new Map(counts.map((item) => [String(item._id), item]));
  return users.map((user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    assignedCount: countMap.get(user.id)?.assigned || 0,
    resolvedCount: countMap.get(user.id)?.resolved || 0
  }));
}

export async function getTeamMember(id) {
  const user = await User.findById(id);
  if (!user) return null;
  const assignedCount = await Vulnerability.countDocuments({ assignee: user.id });
  const resolvedCount = await Vulnerability.countDocuments({ assignee: user.id, status: "Resolved" });
  return { id: user.id, name: user.name, email: user.email, role: user.role, assignedCount, resolvedCount };
}
