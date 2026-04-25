import { describe, expect, it, beforeEach } from "vitest";
import {
  isLikelyLoginForm,
  isLikelySignupForm,
  scoreSignupContext,
} from "../src/lib/signup";

function setHtml(html: string, pathname = "/", search = "") {
  document.body.innerHTML = html;
  // happy-dom lets us reassign location.pathname.
  history.replaceState(null, "", pathname + (search ? "?" + search : ""));
}

function emailInput(): HTMLInputElement {
  const el = document.querySelector('input[type="email"]') as HTMLInputElement;
  if (!el) throw new Error("no email input in fixture");
  return el;
}

describe("scoreSignupContext", () => {
  beforeEach(() => {
    setHtml("");
  });

  it("scores a clean signup form positively", () => {
    setHtml(
      `<form>
         <h1>Create your account</h1>
         <input type="text" name="firstName" />
         <input type="email" />
         <input type="password" />
         <input type="password" name="confirm" />
         <button>Sign up</button>
       </form>`,
      "/signup",
    );
    const { score } = scoreSignupContext(emailInput());
    expect(score).toBeGreaterThanOrEqual(4);
    expect(isLikelySignupForm(emailInput())).toBe(true);
  });

  it("scores a clean login form negatively", () => {
    setHtml(
      `<form>
         <h2>Sign in</h2>
         <input type="email" />
         <input type="password" />
         <button>Log in</button>
       </form>`,
      "/login",
    );
    const { score } = scoreSignupContext(emailInput());
    expect(score).toBeLessThan(0);
    expect(isLikelyLoginForm(emailInput())).toBe(true);
  });

  it("treats a 'forgot password?' page as login-ish", () => {
    setHtml(
      `<form>
         <h1>Reset your password</h1>
         <input type="email" />
         <button>Send reset link</button>
       </form>`,
      "/forgot-password",
    );
    expect(isLikelyLoginForm(emailInput())).toBe(true);
    expect(isLikelySignupForm(emailInput())).toBe(false);
  });

  it("an ambiguous newsletter input scores neutral", () => {
    setHtml(
      `<form>
         <input type="email" placeholder="Get the newsletter" />
         <button>Subscribe</button>
       </form>`,
      "/blog",
    );
    expect(isLikelySignupForm(emailInput())).toBe(false);
    expect(isLikelyLoginForm(emailInput())).toBe(false);
  });

  it("'already have an account?' under a signup counts as signup", () => {
    setHtml(
      `<form>
         <input type="email" />
         <input type="password" />
         <input type="password" />
         <button>Create account</button>
         <p>Already have an account? <a href="/login">Sign in</a></p>
       </form>`,
      "/",
    );
    expect(isLikelySignupForm(emailInput())).toBe(true);
  });
});
