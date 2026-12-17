import { HttpError } from "../utils/HttpError.js";

const TYPES = ["lost", "found"];
const STATUSES = ["open", "claimed"];

const items = [
  {
    id: 1,
    name: "Black Backpack",
    description: "Black bag with a blue notebook inside",
    location: "Main Library",
    type: "lost",
    status: "open",
    dateReported: "2026-12-10",
  },
  {
    id: 2,
    name: "USB-C Charger",
    description: "White 65W laptop charger",
    location: "Engineering Building",
    type: "found",
    status: "open",
    dateReported: "2026-12-11",
  },
  {
    id: 3,
    name: "Student ID Holder",
    description: "Brown leather holder with a student ID",
    location: "Cafeteria",
    type: "found",
    status: "open",
    dateReported: "2026-12-12",
  },
  {
    id: 4,
    name: "House Keys",
    description: "Three keys on a red keychain",
    location: "Science Block",
    type: "lost",
    status: "open",
    dateReported: "2026-12-13",
  },
  {
    id: 5,
    name: "Chemistry Notebook",
    description: "Green notebook with a periodic table sticker",
    location: "Lecture Hall B",
    type: "found",
    status: "claimed",
    dateReported: "2026-12-14",
  },
  {
    id: 6,
    name: "Wireless Earbuds",
    description: "Black earbuds in a small charging case",
    location: "Sports Field",
    type: "lost",
    status: "open",
    dateReported: "2026-12-15",
  },
];

let nextId = 7;

function findItem(id) {
  const item = items.find((i) => i.id === id);
  if (!item) throw new HttpError(404, "Item not found");
  return item;
}

export function listItems(query) {
  const { type, status, ...unknown } = query;

  if (Object.keys(unknown).length > 0) {
    throw new HttpError(
      400,
      `Unknown query parameter: ${Object.keys(unknown).join(", ")}`,
    );
  }
  if (type !== undefined && !TYPES.includes(type)) {
    throw new HttpError(400, 'type must be "lost" or "found"');
  }
  if (status !== undefined && !STATUSES.includes(status)) {
    throw new HttpError(400, 'status must be "open" or "claimed"');
  }

  return items.filter(
    (i) =>
      (type === undefined || i.type === type) &&
      (status === undefined || i.status === status),
  );
}

export function getItemById(id) {
  return findItem(id);
}

export function createItem(data) {
  const item = {
    id: nextId++,
    name: data.name.trim(),
    description: data.description.trim(),
    location: data.location.trim(),
    type: data.type,
    status: "open",
    dateReported: new Date().toISOString().slice(0, 10),
  };
  if (data.category !== undefined) item.category = data.category.trim();

  items.push(item);
  return item;
}

export function updateItem(id, changes) {
  const item = findItem(id);

  for (const [key, value] of Object.entries(changes)) {
    item[key] = typeof value === "string" ? value.trim() : value;
  }
  return item;
}

export function claimItem(id) {
  const item = findItem(id);

  if (item.status === "claimed") {
    throw new HttpError(409, "Item already claimed");
  }
  item.status = "claimed";
  return item;
}

export function deleteItem(id) {
  findItem(id); // throws 404 if missing
  const index = items.findIndex((i) => i.id === id);
  items.splice(index, 1);
}
