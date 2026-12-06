const { signToken } = require("../middleware/auth");

function login(req, res) {
  const { username, password } = req.body || {};
  const expectedUser = process.env.ADMIN_USERNAME;
  const expectedPass = process.env.ADMIN_PASSWORD;

  if (!expectedUser || !expectedPass) {
    return res.status(503).json({
      message: "Admin credentials are not configured in .env."
    });
  }

  if (username !== expectedUser || password !== expectedPass) {
    return res.status(401).json({
      message: "Invalid username or password."
    });
  }

  const token = signToken(expectedUser);
  res.json({
    token,
    username: expectedUser
  });
}

function getSession(req, res) {
  res.json({
    username: req.admin.username,
    role: req.admin.role
  });
}

module.exports = {
  login,
  getSession
};
