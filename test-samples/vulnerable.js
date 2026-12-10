const express = require("express");
const { exec } = require("child_process");
const fs = require("fs");
const app = express();

// Hardcoded credentials
const DB_PASSWORD = "SuperSecret123";
const API_KEY = "sk-live-1234567890abcdef";

app.get("/user", (req, res) => {
  // SQL injection: string concatenation
  const query = "SELECT * FROM users WHERE name = '" + req.query.name + "'";
  db.query(query);
  res.send("ok");
});

app.get("/ping", (req, res) => {
  // Command injection
  exec("ping -c 1 " + req.query.host);
  res.send("ok");
});

app.get("/calc", (req, res) => {
  // Dangerous function: eval
  res.send(String(eval(req.query.expr)));
});

app.get("/hello", (req, res) => {
  // XSS: untrusted data written as HTML
  document.getElementById("out").innerHTML = req.query.name;
  res.send("<h1>Hello " + req.query.name + "</h1>");
});

app.get("/token", (req, res) => {
  // Insecure randomness
  res.send(Math.random().toString(36).slice(2));
});

function merge(target, source) {
  // Prototype pollution: no check for __proto__
  for (const key in source) {
    if (typeof source[key] === "object") {
      target[key] = merge(target[key] || {}, source[key]);
    } else {
      target[key] = source[key];
    }
  }
  return target;
}

app.post("/settings", (req, res) => {
  merge({}, req.body);
  res.send("ok");
});

app.get("/file", (req, res) => {
  // Path traversal
  res.send(fs.readFileSync("/var/data/" + req.query.f, "utf8"));
});

app.listen(3000);