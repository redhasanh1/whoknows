/**
 * Heuristics to find email inputs in the DOM.
 *
 * We're conservative: false positives (badging a non-email field) is bad UX.
 * We require at least one strong signal:
 *   - type="email"
 *   - autocomplete contains "email"
 *   - name/id/placeholder/aria-label looks like email
 */

const EMAIL_HINT_RE = /e[\s_\-]?mail|e\.mail|courriel|correo/i;

export function isLikelyEmailInput(el: Element): el is HTMLInputElement {
  if (!(el instanceof HTMLInputElement)) return false;
  if (el.disabled || el.readOnly) return false;
  if (el.type === "hidden" || el.type === "submit" || el.type === "button") {
    return false;
  }
  if (!isVisible(el)) return false;

  const type = (el.type || "").toLowerCase();
  if (type === "email") return true;

  const autocomplete = (el.autocomplete || "").toLowerCase();
  if (autocomplete.includes("email")) return true;

  const tokens = [
    el.name,
    el.id,
    el.placeholder,
    el.getAttribute("aria-label") ?? "",
    el.getAttribute("data-testid") ?? "",
  ].join(" ");
  if (EMAIL_HINT_RE.test(tokens)) {
    // Extra guard: don't badge password / search / phone fields that happen
    // to mention the word "email" in error text.
    if (type === "password" || type === "tel" || type === "search") return false;
    return true;
  }

  return false;
}

function isVisible(el: HTMLElement): boolean {
  if (!el.isConnected) return false;
  // offsetParent === null when display:none (cheap check).
  if (el.offsetParent === null && el.getClientRects().length === 0) {
    return false;
  }
  const style = el.ownerDocument.defaultView?.getComputedStyle(el);
  if (!style) return true; // assume visible if we can't check
  if (style.visibility === "hidden" || style.opacity === "0") return false;
  if (parseInt(style.width, 10) < 50 || parseInt(style.height, 10) < 12) {
    // Likely a hidden honeypot.
    return false;
  }
  return true;
}

/** Find every email input currently in the DOM. */
export function findEmailInputs(root: Document | Element = document): HTMLInputElement[] {
  const out: HTMLInputElement[] = [];
  const inputs = root.querySelectorAll("input");
  for (const el of inputs) {
    if (isLikelyEmailInput(el)) out.push(el);
  }
  return out;
}
