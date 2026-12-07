import request from "supertest";
import app from "../server.js";

process.env.JWT_SECRET ||= "test-only-secret-for-jest";

function makeAccount() {
  const uniqueId = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  return {
    name: "Test User",
    email: `test-${uniqueId}@example.com`,
    password: "safe-password-123",
    uniqueId,
  };
}

test("registers an account and rejects invalid or duplicate registrations", async () => {
  const account = makeAccount();
  const invalidResponse = await request(app)
    .post("/api/auth/register")
    .send({ name: "", email: "not-an-email", password: "short" });
  expect(invalidResponse.status).toBe(400);

  const response = await request(app).post("/api/auth/register").send(account);
  expect(response.status).toBe(201);
  expect(response.body.user).toMatchObject({
    name: account.name,
    email: account.email,
  });
  expect(response.body.token).toEqual(expect.any(String));
  expect(response.body.user.passwordHash).toBeUndefined();

  const duplicateResponse = await request(app).post("/api/auth/register").send(account);
  expect(duplicateResponse.status).toBe(409);
});

test("logs in with valid credentials and rejects invalid credentials", async () => {
  const account = makeAccount();
  await request(app).post("/api/auth/register").send(account).expect(201);

  const invalidResponse = await request(app)
    .post("/api/auth/login")
    .send({ email: account.email, password: "wrong-password" });
  expect(invalidResponse.status).toBe(401);

  const missingResponse = await request(app)
    .post("/api/auth/login")
    .send({ email: account.email });
  expect(missingResponse.status).toBe(400);

  const response = await request(app).post("/api/auth/login").send({
    email: account.email.toUpperCase(),
    password: account.password,
  });
  expect(response.status).toBe(200);
  expect(response.body.token).toEqual(expect.any(String));
  expect(response.body.user.email).toBe(account.email);
});

test("protects the dashboard and returns student and college counts", async () => {
  const account = makeAccount();
  const unauthorizedResponse = await request(app).get("/api/dashboard");
  expect(unauthorizedResponse.status).toBe(401);

  const beforeStudents = await request(app).get("/api/students");
  const beforeColleges = await request(app).get("/api/colleges");

  await request(app).post("/api/students").send({
    name: "Analytics Student",
    age: 24,
    email: `student-${account.uniqueId}@example.com`,
  }).expect(201);
  await request(app).post("/api/colleges").send({
    name: `Analytics College ${account.uniqueId}`,
    location: `Test Location ${account.uniqueId}`,
  }).expect(201);

  const registration = await request(app).post("/api/auth/register").send(account);
  const response = await request(app)
    .get("/api/dashboard")
    .set("Authorization", `Bearer ${registration.body.token}`);

  expect(response.status).toBe(200);
  expect(response.body.user.email).toBe(account.email);
  expect(response.body.stats).toEqual({
    totalStudents: beforeStudents.body.length + 1,
    totalColleges: beforeColleges.body.length + 1,
  });
});

test("protects analytics and reports student ages and college locations", async () => {
  const account = makeAccount();
  const unauthorizedResponse = await request(app).get("/api/analytics");
  expect(unauthorizedResponse.status).toBe(401);

  await request(app).post("/api/students").send({
    name: "Age Analytics Student",
    age: 37,
    email: `age-${account.uniqueId}@example.com`,
  }).expect(201);
  await request(app).post("/api/colleges").send({
    name: `Location Analytics College ${account.uniqueId}`,
    location: `Analytics Location ${account.uniqueId}`,
  }).expect(201);

  const registration = await request(app).post("/api/auth/register").send(account);
  const response = await request(app)
    .get("/api/analytics")
    .set("Authorization", `Bearer ${registration.body.token}`);

  expect(response.status).toBe(200);
  expect(response.body.studentsByAge).toContainEqual({ age: 37, count: 1 });
  expect(response.body.collegesByLocation).toContainEqual({
    location: `Analytics Location ${account.uniqueId}`,
    count: 1,
  });
});
