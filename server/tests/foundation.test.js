import "dotenv/config";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import request from "supertest";
import { createApp } from "../src/app.js";
import User from "../src/models/User.js";
import Vulnerability from "../src/models/Vulnerability.js";
import Activity from "../src/models/Activity.js";

const testUri = process.env.TEST_MONGO_URI;
if (!testUri || testUri.endsWith("/patchtrack")) {
  throw new Error("TEST_MONGO_URI must point to a test database");
}
process.env.JWT_SECRET = process.env.JWT_SECRET || "test-only-secret";

const app = createApp();

async function registerAgent(agent, body) {
  return agent.post("/api/auth/register").send(body);
}

function finding(overrides = {}) {
  return {
    title: "Test finding",
    description: "Test description",
    affectedAsset: "test.example.com",
    category: "Test",
    severity: "Medium",
    cvss: 5,
    discoveryDate: new Date("2026-12-01"),
    remediationDeadline: new Date("2026-12-31"),
    status: "Open",
    remediationNotes: "",
    ...overrides
  };
}

beforeAll(async () => {
  await mongoose.connect(testUri);
});

beforeEach(async () => {
  await Promise.all([
    User.deleteMany({}),
    Vulnerability.deleteMany({}),
    Activity.deleteMany({})
  ]);
});

afterAll(async () => {
  await Promise.all([
    User.deleteMany({}),
    Vulnerability.deleteMany({}),
    Activity.deleteMany({})
  ]);
  await mongoose.disconnect();
});

describe("health and authentication", () => {
  it("returns health and rejects protected routes without a cookie", async () => {
    expect((await request(app).get("/api/health")).status).toBe(200);
    expect((await request(app).get("/api/auth/me")).status).toBe(401);
  });

  it("registers a developer, rejects duplicate and blocks self-Admin", async () => {
    const agent = request(app);
    const success = await registerAgent(agent, { name: "Dev One", email: "dev1@example.com", password: "password123", role: "Developer" });
    expect(success.status).toBe(201);
    expect((await registerAgent(agent, { name: "Dev One", email: "dev1@example.com", password: "password123" })).status).toBe(409);
    expect((await registerAgent(agent, { name: "Admin", email: "admin@example.com", password: "password123", role: "Admin" })).status).toBe(400);
  });

  it("logs in with an HttpOnly cookie and serves /me", async () => {
    await registerAgent(request(app), { name: "Analyst", email: "analyst@example.com", password: "password123", role: "Analyst" });
    const agent = request.agent(app);
    const login = await agent.post("/api/auth/login").send({ email: "analyst@example.com", password: "password123" });
    expect(login.status).toBe(200);
    expect(login.headers["set-cookie"][0]).toContain("HttpOnly");
    expect((await request(app).post("/api/auth/login").send({ email: "analyst@example.com", password: "wrongpassword" })).status).toBe(401);
    expect((await agent.get("/api/auth/me")).status).toBe(200);
  });
});

describe("vulnerability workflows", () => {
  async function createUsers() {
    const passwordHash = await bcrypt.hash("password123", 4);
    const analyst = await User.create({ name: "Analyst", email: "analyst@example.com", passwordHash, role: "Analyst" });
    const developer = await User.create({ name: "Developer", email: "developer@example.com", passwordHash, role: "Developer" });
    return { analyst, developer };
  }

  async function loginAs(email) {
    const agent = request.agent(app);
    await agent.post("/api/auth/login").send({ email, password: "password123" });
    return agent;
  }

  it("creates, lists, gets, updates, and deletes a finding", async () => {
    const { analyst, developer } = await createUsers();
    const agent = await loginAs("analyst@example.com");
    const create = await agent.post("/api/vulnerabilities").send(finding({
      title: "SQL injection",
      assignee: developer.id,
      cwe: "CWE-89",
      cve: "CVE-2026-12345"
    }));
    expect(create.status).toBe(201);
    const id = create.body.data.vulnerability._id;

    expect((await agent.get("/api/vulnerabilities").query({ search: "SQL", severity: "Medium", sort: "severity", page: 1, limit: 10 })).status).toBe(200);
    expect((await agent.get(`/api/vulnerabilities/${id}`)).status).toBe(200);
    expect((await agent.put(`/api/vulnerabilities/${id}`).send({ severity: "Critical", assignee: developer.id, remediationNotes: "Patch now" })).status).toBe(200);
    expect((await agent.delete(`/api/vulnerabilities/${id}`)).status).toBe(200);
  });

  it("returns 400 for invalid IDs and bad validation", async () => {
    await createUsers();
    const agent = await loginAs("analyst@example.com");
    expect((await agent.get("/api/vulnerabilities/not-an-id")).status).toBe(400);
    expect((await agent.post("/api/vulnerabilities").send(finding({ cvss: 11 }))).status).toBe(400);
    expect((await agent.post("/api/vulnerabilities").send(finding({ cve: "BAD" }))).status).toBe(400);
    expect((await agent.post("/api/vulnerabilities").send(finding({ cwe: "BAD" }))).status).toBe(400);
    expect((await agent.post("/api/vulnerabilities").send(finding({ discoveryDate: "2026-12-20", remediationDeadline: "2026-12-10" }))).status).toBe(400);
  });

  it("enforces Developer create/delete/unassigned PATCH and assigned PATCH", async () => {
    const { analyst, developer } = await createUsers();
    const devAgent = await loginAs("developer@example.com");
    expect((await devAgent.post("/api/vulnerabilities").send(finding())).status).toBe(403);

    const analystAgent = await loginAs("analyst@example.com");
    const created = await analystAgent.post("/api/vulnerabilities").send(finding({ assignee: developer.id }));
    const id = created.body.data.vulnerability._id;
    expect((await devAgent.patch(`/api/vulnerabilities/${id}/status`).send({ status: "Resolved" })).status).toBe(200);
    expect((await devAgent.delete(`/api/vulnerabilities/${id}`)).status).toBe(403);

    const unassigned = await analystAgent.post("/api/vulnerabilities").send(finding());
    expect((await devAgent.patch(`/api/vulnerabilities/${unassigned.body.data.vulnerability._id}/status`).send({ status: "Resolved" })).status).toBe(403);
  });

  it("logs create, severity, assignment, status, and resolution activity", async () => {
    const { analyst, developer } = await createUsers();
    const agent = await loginAs("analyst@example.com");
    const create = await agent.post("/api/vulnerabilities").send(finding({ assignee: developer.id }));
    const id = create.body.data.vulnerability._id;
    await agent.put(`/api/vulnerabilities/${id}`).send({ severity: "Critical", assignee: developer.id });
    await agent.patch(`/api/vulnerabilities/${id}/status`).send({ status: "Resolved" });
    const activities = await agent.get(`/api/vulnerabilities/${id}/activities`);
    const actions = activities.body.data.activities.map((activity) => activity.action);
    expect(actions).toContain("created");
    expect(actions).toContain("assigned");
    expect(actions).toContain("severity_changed");
    expect(actions).toContain("resolved");
  });

  it("sorts severity rank and paginates findings", async () => {
    const { analyst } = await createUsers();
    const agent = await loginAs("analyst@example.com");
    await agent.post("/api/vulnerabilities").send(finding({ title: "Low", severity: "Low" }));
    await agent.post("/api/vulnerabilities").send(finding({ title: "Critical", severity: "Critical" }));
    await agent.post("/api/vulnerabilities").send(finding({ title: "High", severity: "High" }));
    await agent.post("/api/vulnerabilities").send(finding({ title: "Medium", severity: "Medium" }));
    const list = await agent.get("/api/vulnerabilities").query({ sort: "severity", page: 1, limit: 10 });
    expect(list.status).toBe(200);
    expect(list.body.data.items.map((item) => item.severity)).toEqual(["Critical", "High", "Medium", "Low"]);

    const paged = await agent.get("/api/vulnerabilities").query({ page: 1, limit: 2 });
    expect(paged.body.data.pagination.limit).toBe(2);
    expect(paged.body.data.items.length).toBe(2);
  });
});

describe("dashboard aggregation", () => {
  it("returns counts matching seeded documents", async () => {
    const passwordHash = await bcrypt.hash("password123", 4);
    const analyst = await User.create({ name: "Dashboard Analyst", email: "dashboard@example.com", passwordHash, role: "Analyst" });
    await Vulnerability.create([
      finding({ title: "Critical open", severity: "Critical", status: "Open", createdBy: analyst.id, assignee: analyst.id, remediationDeadline: new Date("2026-12-20") }),
      finding({ title: "High resolved", severity: "High", status: "Resolved", createdBy: analyst.id, assignee: analyst.id }),
      finding({ title: "Low open", severity: "Low", status: "Open", createdBy: analyst.id, assignee: null })
    ]);
    const agent = request.agent(app);
    await agent.post("/api/auth/login").send({ email: "dashboard@example.com", password: "password123" });
    const response = await agent.get("/api/dashboard/stats");
    expect(response.status).toBe(200);
    expect(response.body.data.summary.total).toBe(3);
    expect(response.body.data.summary.critical).toBe(1);
    expect(response.body.data.summary.high).toBe(1);
    expect(response.body.data.summary.open).toBe(2);
    expect(response.body.data.summary.resolved).toBe(1);
  });
});
