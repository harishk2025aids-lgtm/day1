import request from 'supertest';
import app from '../server.js';

test("get all students", async () => {
    const response=await request(app).get("/api/students")
    expect(response.statusCode).toBe(200);
    expect(response.body).toEqual([])
});

test ("add a student", async () => {
    const response=await request(app).post("/api/students").send({
        name: "Harish",
        age: 20,
        email:"harish@example.com"
    })
    expect(response.statusCode).toBe(201);
    expect(response.body).toEqual({
        name: "Harish",
        age: 20,
        email:"harish@example.com"
    })
})
