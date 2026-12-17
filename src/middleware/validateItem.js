import { HttpError } from "../utils/HttpError.js";

const TYPES = ["lost", "found"];
const UPDATABLE = ["name", "description", "location", "type", "category"];

const isText = (v) => typeof v === "string" && v.trim().length > 0;

export function validateNewItem(req, res, next) {
  const body = req.body ?? {};

  if (!isText(body.name))
    return next(new HttpError(400, "A valid name is required"));
  if (!isText(body.description))
    return next(new HttpError(400, "A valid description is required"));
  if (!isText(body.location))
    return next(new HttpError(400, "A valid location is required"));
  if (!TYPES.includes(body.type))
    return next(new HttpError(400, 'type must be "lost" or "found"'));
  if (body.category !== undefined && !isText(body.category)) {
    return next(new HttpError(400, "category must be a non-empty string"));
  }

  next();
}

export function validateItemUpdate(req, res, next) {
  const body = req.body ?? {};
  const keys = Object.keys(body);

  if ("status" in body) {
    return next(
      new HttpError(
        400,
        "Status can only be changed through the claim endpoint",
      ),
    );
  }
  if (keys.length === 0) {
    return next(new HttpError(400, "At least one field to update is required"));
  }
  const invalidKeys = keys.filter((k) => !UPDATABLE.includes(k));
  if (invalidKeys.length > 0) {
    return next(
      new HttpError(400, `Cannot update field(s): ${invalidKeys.join(", ")}`),
    );
  }

  for (const key of keys) {
    if (key === "type") {
      if (!TYPES.includes(body.type))
        return next(new HttpError(400, 'type must be "lost" or "found"'));
    } else if (!isText(body[key])) {
      return next(new HttpError(400, `A valid ${key} is required`));
    }
  }

  next();
}
