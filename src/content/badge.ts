/**
 * Inject a small floating badge anchored to an email input.
 * Uses a Shadow DOM root for style isolation so host-page CSS can't break us.
 */

interface BadgeOptions {
  alias: string;
  tag: string;
  onApply: (overrideTag?: string) => void;
}

const STYLE = `
:host { all: initial; }
.wk-anchor {
  position: absolute;
  z-index: 2147483646;
  pointer-events: none;
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
}
.wk-pill {
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 8px;
  border-radius: 999px;
  background: linear-gradient(135deg, #a78bfa, #7c3aed);
  color: white;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.01em;
  border: none;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(124, 58, 237, 0.45);
  transition: transform 0.12s ease, box-shadow 0.12s ease;
}
.wk-pill:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(124, 58, 237, 0.6);
}
.wk-pill:active {
  transform: translateY(0);
}
.wk-bolt {
  width: 10px;
  height: 10px;
  fill: white;
  flex-shrink: 0;
}
.wk-popover {
  pointer-events: auto;
  margin-top: 6px;
  padding: 10px;
  background: #18181b;
  border: 1px solid #27272a;
  border-radius: 8px;
  color: #e4e4e7;
  font-size: 12px;
  width: 260px;
  box-shadow: 0 8px 24px rgba(0,0,0,0.35);
  display: none;
}
.wk-popover.open { display: block; }
.wk-row { display: flex; align-items: center; gap: 6px; margin-bottom: 6px; }
.wk-label { font-size: 10px; color: #a1a1aa; text-transform: uppercase; letter-spacing: 0.04em; }
.wk-input {
  width: 100%;
  background: #09090b;
  border: 1px solid #27272a;
  color: #fafafa;
  border-radius: 6px;
  padding: 5px 8px;
  font-size: 12px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  box-sizing: border-box;
}
.wk-input:focus { outline: none; border-color: #a78bfa; }
.wk-actions { display: flex; gap: 6px; margin-top: 8px; }
.wk-btn {
  flex: 1;
  padding: 5px 8px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 600;
  border: 1px solid #27272a;
  background: #18181b;
  color: #e4e4e7;
  cursor: pointer;
}
.wk-btn-primary {
  border-color: #7c3aed;
  background: #7c3aed;
  color: white;
}
.wk-btn:hover { filter: brightness(1.1); }
.wk-meta { color: #71717a; font-size: 10px; margin-top: 6px; line-height: 1.4; }
.wk-mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
`;

export interface BadgeHandle {
  destroy: () => void;
  reposition: () => void;
  setAlias: (alias: string, tag: string) => void;
}

export function attachBadge(
  input: HTMLInputElement,
  opts: BadgeOptions,
): BadgeHandle {
  const host = document.createElement("div");
  host.style.all = "initial";
  host.style.position = "absolute";
  host.style.zIndex = "2147483646";
  host.style.pointerEvents = "none";
  document.body.appendChild(host);

  const shadow = host.attachShadow({ mode: "closed" });
  const style = document.createElement("style");
  style.textContent = STYLE;
  shadow.appendChild(style);

  const wrap = document.createElement("div");
  wrap.className = "wk-anchor";
  shadow.appendChild(wrap);

  const pill = document.createElement("button");
  pill.className = "wk-pill";
  pill.type = "button";
  pill.title = "whoknows — fill with a tagged alias";
  wrap.appendChild(pill);

  const bolt = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  bolt.classList.add("wk-bolt");
  bolt.setAttribute("viewBox", "0 0 24 24");
  bolt.innerHTML =
    '<path d="M13 2 4 14h6l-1 8 9-12h-6l1-8z"/>';
  const label = document.createElement("span");
  pill.appendChild(bolt);
  pill.appendChild(label);

  const popover = document.createElement("div");
  popover.className = "wk-popover";
  popover.innerHTML = `
    <div class="wk-row"><span class="wk-label">tag</span></div>
    <input class="wk-input wk-tag-input" type="text" />
    <div class="wk-row" style="margin-top:8px"><span class="wk-label">alias</span></div>
    <div class="wk-mono wk-alias-preview" style="word-break:break-all"></div>
    <div class="wk-actions">
      <button class="wk-btn wk-btn-cancel" type="button">Cancel</button>
      <button class="wk-btn wk-btn-primary wk-btn-apply" type="button">Fill</button>
    </div>
    <div class="wk-meta">Saved to your local log so you can spot leaks later.</div>
  `;
  wrap.appendChild(popover);

  const tagInput = popover.querySelector(".wk-tag-input") as HTMLInputElement;
  const aliasPreview = popover.querySelector(
    ".wk-alias-preview",
  ) as HTMLDivElement;
  const applyBtn = popover.querySelector(".wk-btn-apply") as HTMLButtonElement;
  const cancelBtn = popover.querySelector(".wk-btn-cancel") as HTMLButtonElement;

  let currentAlias = opts.alias;
  let currentTag = opts.tag;

  function refreshLabel() {
    label.textContent = `+${currentTag}`;
  }
  function refreshPreview() {
    tagInput.value = currentTag;
    aliasPreview.textContent = currentAlias;
  }
  refreshLabel();
  refreshPreview();

  function open() {
    popover.classList.add("open");
    tagInput.focus();
    tagInput.select();
  }
  function close() {
    popover.classList.remove("open");
  }

  pill.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (popover.classList.contains("open")) close();
    else open();
  });

  cancelBtn.addEventListener("click", (e) => {
    e.preventDefault();
    close();
  });

  applyBtn.addEventListener("click", (e) => {
    e.preventDefault();
    const overrideTag = tagInput.value.trim() || currentTag;
    close();
    opts.onApply(overrideTag);
  });

  // Tag-input live preview updates the alias preview, but the parent computes
  // the actual alias string when applying — we just re-render it here.
  tagInput.addEventListener("input", () => {
    const newTag =
      tagInput.value.trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-") ||
      "site";
    // Replace the existing tag inside currentAlias for the preview.
    aliasPreview.textContent = swapTag(currentAlias, currentTag, newTag);
  });

  // Keep the badge anchored next to the input on layout changes.
  function reposition() {
    if (!input.isConnected) {
      destroy();
      return;
    }
    const rect = input.getBoundingClientRect();
    const top = rect.top + window.scrollY + (rect.height - 22) / 2;
    // Right side, just inside the input field's right edge.
    const left = rect.right + window.scrollX - 92;
    wrap.style.left = `${Math.max(left, 4)}px`;
    wrap.style.top = `${Math.max(top, 4)}px`;
  }
  reposition();

  const ro = new ResizeObserver(reposition);
  ro.observe(input);
  document.addEventListener("scroll", reposition, true);
  window.addEventListener("resize", reposition);

  function destroy() {
    ro.disconnect();
    document.removeEventListener("scroll", reposition, true);
    window.removeEventListener("resize", reposition);
    host.remove();
  }

  function setAlias(alias: string, tag: string) {
    currentAlias = alias;
    currentTag = tag;
    refreshLabel();
    refreshPreview();
  }

  return { destroy, reposition, setAlias };
}

/** Replace the part after the last separator in the local-part with newTag. */
function swapTag(alias: string, oldTag: string, newTag: string): string {
  return alias.replace(`+${oldTag}@`, `+${newTag}@`).replace(
    `-${oldTag}@`,
    `-${newTag}@`,
  );
}
