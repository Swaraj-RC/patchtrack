import { getDashboard, getSeverityStats, getDiscoveryTrends } from "../services/dashboardService.js";

export async function stats(req, res, next) {
  try { res.json({ success: true, data: await getDashboard(req.user) }); }
  catch (error) { next(error); }
}

export async function severity(req, res, next) {
  try { res.json({ success: true, data: { severity: await getSeverityStats() } }); }
  catch (error) { next(error); }
}

export async function trends(req, res, next) {
  try { res.json({ success: true, data: { discoveryTrend: await getDiscoveryTrends() } }); }
  catch (error) { next(error); }
}
