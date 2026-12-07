import request from "supertest";
import app from "../server.js";

test("lists colleges, creates one, updates it, then deletes it", async () => {
  const initialResponse = await request(app).get("/api/colleges");
  expect(initialResponse.statusCode).toBe(200);
  expect(initialResponse.body).toEqual([]);

  const college = {
    name: "Test College",
    location: "North",
  };
  const createResponse = await request(app).post("/api/colleges").send(college);
  expect(createResponse.statusCode).toBe(201);
  expect(createResponse.body).toEqual(college);

  const updatedCollege = { ...college, location: "South" };
  const updateResponse = await request(app)
    .put(`/api/colleges/${encodeURIComponent(college.name)}`)
    .send({ location: updatedCollege.location });
  expect(updateResponse.statusCode).toBe(200);
  expect(updateResponse.body).toEqual(updatedCollege);

  const deleteResponse = await request(app)
    .delete(`/api/colleges/${encodeURIComponent(college.name)}`);
  expect(deleteResponse.statusCode).toBe(204);

  const finalResponse = await request(app).get("/api/colleges");
  expect(finalResponse.body).toEqual([]);
});

test("rejects incomplete college data and returns 404 for unknown colleges", async () => {
  const invalidCreateResponse = await request(app)
    .post("/api/colleges")
    .send({ name: "Incomplete College" });
  expect(invalidCreateResponse.statusCode).toBe(400);

  const missingCollegeResponse = await request(app)
    .put("/api/colleges/Unknown")
    .send({ location: "North" });
  expect(missingCollegeResponse.statusCode).toBe(404);
});
