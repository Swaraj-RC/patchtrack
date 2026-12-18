import Vulnerability from "../models/Vulnerability.js";
import mongoose from "mongoose";

export async function getDashboard(user) {
  const now = new Date();
  const [summary, severity, status, discoveryTrend, recent, myTasks, overdue] = await Promise.all([
    Vulnerability.aggregate([
      { $facet: {
        total: [{ $count: "count" }],
        critical: [{ $match: { severity: "Critical" } }, { $count: "count" }],
        high: [{ $match: { severity: "High" } }, { $count: "count" }],
        open: [{ $match: { status: { $in: ["Open", "In Progress", "Under Review"] } } }, { $count: "count" }],
        resolved: [{ $match: { status: "Resolved" } }, { $count: "count" }],
        overdue: [{ $match: { status: { $ne: "Resolved" }, remediationDeadline: { $lt: now } } }, { $count: "count" }]
      } },
      { $project: {
        total: { $ifNull: [{ $arrayElemAt: ["$total.count", 0] }, 0] },
        critical: { $ifNull: [{ $arrayElemAt: ["$critical.count", 0] }, 0] },
        high: { $ifNull: [{ $arrayElemAt: ["$high.count", 0] }, 0] },
        open: { $ifNull: [{ $arrayElemAt: ["$open.count", 0] }, 0] },
        resolved: { $ifNull: [{ $arrayElemAt: ["$resolved.count", 0] }, 0] },
        overdue: { $ifNull: [{ $arrayElemAt: ["$overdue.count", 0] }, 0] }
      } }
    ]),
    Vulnerability.aggregate([{ $group: { _id: "$severity", count: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
    Vulnerability.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
    Vulnerability.aggregate([
      { $match: { discoveryDate: { $gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$discoveryDate" } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]),
    Vulnerability.find().populate("assignee", "name").sort({ createdAt: -1 }).limit(5),
    Vulnerability.find({ assignee: new mongoose.Types.ObjectId(user.id), status: { $ne: "Resolved" } })
      .sort({ remediationDeadline: 1 }).limit(10),
    Vulnerability.countDocuments({ assignee: new mongoose.Types.ObjectId(user.id), status: { $ne: "Resolved" }, remediationDeadline: { $lt: now } })
  ]);

  return {
    summary: summary[0],
    severity,
    status,
    discoveryTrend,
    recent,
    myTasks,
    myOverdueCount: overdue
  };
}

export async function getSeverityStats() {
  return Vulnerability.aggregate([
    { $group: { _id: "$severity", count: { $sum: 1 } } },
    { $sort: { _id: 1 } }
  ]);
}

export async function getDiscoveryTrends() {
  const start = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  return Vulnerability.aggregate([
    { $match: { discoveryDate: { $gte: start } } },
    { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$discoveryDate" } }, count: { $sum: 1 } } },
    { $sort: { _id: 1 } }
  ]);
}
