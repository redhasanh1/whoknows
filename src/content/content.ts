/**
 * Content script entry. Detects email inputs, attaches a whoknows badge to
 * each, and on click fills the input with a tagged alias and logs the event.
 *
 * No network calls. No analytics. The only outbound communication is a
 * chrome.runtime.sendMessage to the extension's own service worker.
 */
import { findEmailInputs, isLikelyEmailInput } from "./detect";
import { attachBadge, type BadgeHandle } from "./badge";
import { tagFromHostname, buildAlias } from "../lib/tag";
import { detectProvider, isLikelyGmailFamily } from "../lib/provider";
import { isLikelySignupForm, isLikelyLoginForm } from "../lib/signup";
import type { AliasEntry, Msg, UserConfig } from "../lib/types";

let config: UserConfig | null = null;
const handles = new WeakMap<HTMLInputElement, BadgeHandle>();

async function init() {
  const reply = (await chrome.runtime.sendMessage({
    type: "config:get",
  } as Msg)) as { config: UserConfig | null } | undefined;
  config = reply?.config ?? null;

  if (!config || !config.enabled) return;

  scan();

  // Re-scan when the page mutates — SPAs frequently inject forms late.
  let scheduled = false;
  const mo = new MutationObserver(() => {
    // Debounce by scheduling on next paint.
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      scan();
    });
  });
  mo.observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["type", "name", "id", "placeholder", "aria-label"],
  });

  // Also re-scan if the user navigates within an SPA.
  window.addEventListener("popstate", scan);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") scan();
  });
}

function scan() {
  if (!config) return;
  const inputs = findEmailInputs();
  // Attach to new inputs.
  for (const input of inputs) {
    if (handles.has(input)) continue;
    attach(input);
  }
}

function attach(input: HTMLInputElement) {
  if (!config) return;
  const tag = tagFromHostname(location.hostname);
  const provider = detectProvider(config.baseEmail);
  const useDots =
    config.mode === "plus+dots" && isLikelyGmailFamily(config.baseEmail);
  const customDomain =
    config.mode === "custom-domain" && config.customDomain
      ? config.customDomain
      : undefined;
  const alias = buildAlias(config.baseEmail, tag, provider.separator, {
    useDots,
    customDomain,
  });

  function applyAlias(overrideTag?: string, source: "click" | "auto" = "click") {
    const finalTag = overrideTag ?? tag;
    const finalAlias = buildAlias(
      config!.baseEmail,
      finalTag,
      provider.separator,
      { useDots, customDomain },
    );
    fillInput(input, finalAlias);
    logEntry({
      id: crypto.randomUUID(),
      site: registrableHost(location.hostname),
      tag: finalTag,
      alias: finalAlias,
      ts: Date.now(),
      url: location.href,
    });
    if (source === "auto") {
      showToast(finalAlias);
    }
  }

  const handle = attachBadge(input, {
    alias,
    tag,
    onApply: (overrideTag) => applyAlias(overrideTag, "click"),
  });
  handles.set(input, handle);

  // Tear down if the input itself goes away.
  const watcher = new MutationObserver(() => {
    if (!isLikelyEmailInput(input)) {
      handle.destroy();
      handles.delete(input);
      watcher.disconnect();
    } else {
      handle.reposition();
    }
  });
  if (input.parentElement) {
    watcher.observe(input.parentElement, {
      childList: true,
      attributes: true,
      attributeFilter: ["type", "value", "style", "class", "disabled", "readonly"],
    });
  }

  // Auto-fill if it's clearly a signup form, the input is empty, and the
  // user hasn't disabled auto-fill in their config.
  if (config.autoFill !== false && input.value === "") {
    if (isLikelyLoginForm(input)) {
      // Confidently a login → never auto-fill (would break the login).
      return;
    }
    if (isLikelySignupForm(input)) {
      applyAlias(undefined, "auto");
    }
  }
}

function fillInput(input: HTMLInputElement, value: string) {
  // React/Vue track the underlying HTML setter to know "real" user changes.
  // Using the prototype setter + dispatching events fakes a user edit so SPA
  // form state updates correctly.
  const setter = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    "value",
  )?.set;
  if (setter) {
    setter.call(input, value);
  } else {
    input.value = value;
  }
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.dispatchEvent(new Event("change", { bubbles: true }));
  input.focus();
}

function logEntry(entry: AliasEntry) {
  void chrome.runtime.sendMessage({ type: "log:create", entry } as Msg);
}

/** Drop the leading "www." (and other generic subdomains) for the log site label. */
function registrableHost(hostname: string): string {
  return hostname.replace(/^www\./, "");
}

/** Brief floating notification that an auto-fill happened. */
let toastEl: HTMLDivElement | null = null;
let toastTimer: number | null = null;
function showToast(alias: string) {
  if (toastEl) toastEl.remove();
  if (toastTimer) clearTimeout(toastTimer);

  const host = document.createElement("div");
  host.style.all = "initial";
  host.style.position = "fixed";
  host.style.bottom = "16px";
  host.style.right = "16px";
  host.style.zIndex = "2147483647";
  document.body.appendChild(host);

  const shadow = host.attachShadow({ mode: "closed" });
  shadow.innerHTML = `
    <style>
      .t {
        font-family: Inter, ui-sans-serif, system-ui, sans-serif;
        background: #18181b;
        color: #e4e4e7;
        border: 1px solid #3f3f46;
        border-left: 3px solid #a78bfa;
        border-radius: 8px;
        padding: 10px 12px 10px 14px;
        font-size: 12px;
        max-width: 320px;
        box-shadow: 0 8px 24px rgba(0,0,0,0.45);
        animation: in 0.18s ease-out;
      }
      .t .label { color: #a78bfa; font-weight: 700; font-size: 10px; letter-spacing: 0.05em; text-transform: uppercase; }
      .t .alias { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; word-break: break-all; margin-top: 4px; color: #fafafa; }
      .t .hint { color: #71717a; font-size: 10px; margin-top: 4px; }
      @keyframes in {
        from { transform: translateY(8px); opacity: 0; }
        to { transform: translateY(0); opacity: 1; }
      }
    </style>
    <div class="t">
      <div class="label">⚡ whoknows tagged</div>
      <div class="alias"></div>
      <div class="hint">Click ⚡ next to the field to change.</div>
    </div>
  `;
  const aliasNode = shadow.querySelector(".alias")!;
  aliasNode.textContent = alias;
  toastEl = host;

  toastTimer = window.setTimeout(() => {
    if (toastEl) {
      toastEl.style.transition = "opacity 0.2s ease-out";
      toastEl.style.opacity = "0";
      setTimeout(() => toastEl?.remove(), 220);
    }
    toastEl = null;
    toastTimer = null;
  }, 3200);
}

void init();
