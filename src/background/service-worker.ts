/// <reference types="chrome" />

import {
  getConfig,
  setConfig,
  listEntries,
  addEntry,
  flagEntry,
  deleteEntry,
} from "../lib/storage";
import type { Msg } from "../lib/types";

chrome.runtime.onMessage.addListener(
  (msg: Msg, _sender, sendResponse) => {
    handle(msg)
      .then((reply) => sendResponse(reply))
      .catch((e) => sendResponse({ error: String(e) }));
    return true; // keep the channel open for async sendResponse
  },
);

async function handle(msg: Msg): Promise<unknown> {
  switch (msg.type) {
    case "config:get":
      return { config: await getConfig() };
    case "config:set":
      await setConfig(msg.config);
      return { ok: true };
    case "log:create":
      await addEntry(msg.entry);
      return { ok: true };
    case "log:list":
      return { entries: await listEntries() };
    case "log:flag":
      await flagEntry(msg.id, msg.flagged, msg.note);
      return { ok: true };
    case "log:delete":
      await deleteEntry(msg.id);
      return { ok: true };
    default:
      return { ok: false, error: "unknown message type" };
  }
}

// Open setup page on first install.
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === "install") {
    chrome.action.openPopup?.().catch(() => {
      // openPopup is gated by a user gesture in some Chrome versions; ignore.
    });
  }
});
