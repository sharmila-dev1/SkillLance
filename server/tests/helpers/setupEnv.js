process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-secret-".padEnd(48, "x");
process.env.CLIENT_URL = "http://localhost:5173";
process.env.MONGODB_URI = "mongodb://127.0.0.1:1/never-used";
