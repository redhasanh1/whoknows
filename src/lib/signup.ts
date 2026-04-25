/**
 * Heuristics to decide whether an email input is on a SIGNUP form (auto-fill
 * is safe) vs a LOGIN form (must NOT tag — would break login).
 *
 * We compute a score; positive = signup, negative = login, zero = ambiguous.
 *
 * Signals (all rough — combine many for confidence):
 *   URL path keywords           ±2
 *   Form/page heading text      ±2
 *   Submit button text          ±2
 *   Two password inputs nearby  +2 (signup confirms password)
 *   One password input alone    −1 (could be either, lean login)
 *   Name / first-name fields    +1
 *   "Already have an account?"  −2
 *   Google / Apple oauth button +0 (neutral, present on both)
 */

const SIGNUP_KEYWORDS =
  /(sign[\s_-]?up|signup|register|registration|create[\s_-]?account|join|new[\s_-]?account|get[\s_-]?started|create[\s_-]?your[\s_-]?account)/i;

const LOGIN_KEYWORDS =
  /(log[\s_-]?in|login|sign[\s_-]?in|signin|forgot[\s_-]?password|reset[\s_-]?password)/i;

const NAME_FIELD_RE = /(first[\s_-]?name|last[\s_-]?name|full[\s_-]?name|^name$|^username$)/i;

const ALREADY_ACCOUNT_RE =
  /(already (have|got) an? account|already a member|already signed up)/i;

export interface SignupScore {
  score: number;
  signals: string[];
}

export function scoreSignupContext(input: HTMLInputElement): SignupScore {
  const signals: string[] = [];
  let score = 0;

  // URL path
  const path = (location.pathname + " " + location.search).toLowerCase();
  if (SIGNUP_KEYWORDS.test(path)) {
    score += 2;
    signals.push("url:signup");
  }
  if (LOGIN_KEYWORDS.test(path)) {
    score -= 2;
    signals.push("url:login");
  }

  // Find the enclosing form (or fall back to the parent block).
  const form = input.closest("form") ?? input.parentElement;
  const scope = form ?? document.body;

  // Submit-style buttons inside the form.
  const buttons = scope.querySelectorAll(
    "button, input[type='submit'], a[role='button']",
  );
  for (const b of buttons) {
    const txt = (b.textContent || (b as HTMLInputElement).value || "")
      .toLowerCase()
      .trim();
    if (!txt) continue;
    if (SIGNUP_KEYWORDS.test(txt)) {
      score += 2;
      signals.push(`btn:+${txt.slice(0, 30)}`);
    } else if (LOGIN_KEYWORDS.test(txt)) {
      score -= 2;
      signals.push(`btn:-${txt.slice(0, 30)}`);
    }
  }

  // Headings / labels in the form's neighborhood.
  const headingNodes = scope.querySelectorAll("h1, h2, h3, legend, label");
  for (const h of headingNodes) {
    const txt = (h.textContent || "").trim();
    if (!txt) continue;
    if (SIGNUP_KEYWORDS.test(txt)) {
      score += 1;
      signals.push(`hdg:+${txt.slice(0, 30)}`);
      break;
    }
    if (LOGIN_KEYWORDS.test(txt)) {
      score -= 1;
      signals.push(`hdg:-${txt.slice(0, 30)}`);
      break;
    }
  }

  // Password input count in the same form.
  const passwords = scope.querySelectorAll("input[type='password']");
  if (passwords.length >= 2) {
    score += 2;
    signals.push(`pw:${passwords.length}`);
  } else if (passwords.length === 1) {
    score -= 1;
    signals.push("pw:1");
  }

  // Name fields: signups usually ask for at least a name.
  const nameFields = Array.from(scope.querySelectorAll("input")).filter(
    (i) => {
      const tokens = `${i.name} ${i.id} ${i.placeholder} ${i.getAttribute("aria-label") ?? ""}`;
      return NAME_FIELD_RE.test(tokens);
    },
  );
  if (nameFields.length > 0) {
    score += 1;
    signals.push("name:field");
  }

  // "Already have an account?" prompt → almost always means we're on a signup.
  // Counter-intuitive but: the prompt appears under the SIGNUP form pointing
  // users to the login form. Treat as a signup signal.
  const bodyText = (scope.textContent || "").slice(0, 4000);
  if (ALREADY_ACCOUNT_RE.test(bodyText)) {
    score += 2;
    signals.push("text:already-have");
  }

  return { score, signals };
}

/** True iff we're confident enough that this is a signup form. */
export function isLikelySignupForm(input: HTMLInputElement): boolean {
  const { score } = scoreSignupContext(input);
  return score >= 2;
}

/** True iff we're confident this is a login form (skip auto-fill entirely). */
export function isLikelyLoginForm(input: HTMLInputElement): boolean {
  const { score } = scoreSignupContext(input);
  return score <= -2;
}
