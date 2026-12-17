import * as itemService from "../services/itemService.js";
import { HttpError } from "../utils/HttpError.js";

function parseId(raw) {
  if (!/^[1-9]\d*$/.test(raw)) {
    throw new HttpError(400, "Invalid item ID");
  }
  return Number(raw);
}

export function getItems(req, res) {
  res.json(itemService.listItems(req.query));
}

export function getItem(req, res) {
  res.json(itemService.getItemById(parseId(req.params.id)));
}

export function createItem(req, res) {
  const item = itemService.createItem(req.body);
  res.status(201).json(item);
}

export function updateItem(req, res) {
  res.json(itemService.updateItem(parseId(req.params.id), req.body));
}

export function claimItem(req, res) {
  res.json(itemService.claimItem(parseId(req.params.id)));
}

export function deleteItem(req, res) {
  itemService.deleteItem(parseId(req.params.id));
  res.status(204).send();
}
