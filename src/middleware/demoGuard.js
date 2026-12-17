import { HttpError } from "../utils/HttpError.js";

// DEMONSTRATION ONLY - not real authentication.
// The role comes from a server-owned environment variable, never from the client.
export function demoGuard(req, res, next) {
  const role = process.env.DEMO_ROLE || "student";

  if (role !== "admin") {
    return next(new HttpError(403, "Admin access required"));
  }
  next();
}
