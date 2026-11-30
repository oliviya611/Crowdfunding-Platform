import { Notification } from "../models/index.js";
export async function notify(recipient, title, message, link = "") {
  if (recipient) await Notification.create({ recipient, title, message, link });
}
