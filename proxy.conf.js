require('dotenv').config();

const target = process.env.BACKEND_URL || "http://localhost:8080";

module.exports = {
  "/api/v1": {
    target,
    secure: false,
    changeOrigin: true,
  },
};
