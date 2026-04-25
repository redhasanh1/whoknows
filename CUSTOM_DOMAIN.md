# Bulletproof aliases with a custom domain (5-min setup)

The `+tag` trick has a real weakness: a determined data broker can strip the `+sitename` and recover your base email with one line of code. Gmail dot-encoding survives that, but only on Gmail. For Hotmail/Outlook/Yahoo/Proton/iCloud, there's no native trick that defeats stripping.

The bulletproof fix is **a custom domain with catch-all forwarding**. Each alias becomes a *structurally distinct* email — `amazon@yourdomain.com`, `spotify@yourdomain.com` — with no `+` or dots to strip. Mail forwards to your existing inbox automatically.

Total cost: ~$10/year for the domain. Setup time: ~5 minutes if you're not already on Cloudflare, ~30 seconds if you are.

## The setup

### 1. Get a domain (skip if you already have one)

Buy from any registrar — [Cloudflare Registrar](https://www.cloudflare.com/products/registrar/) is the simplest because it puts the domain on Cloudflare DNS automatically. ~$10/year for `.com`. Alternatives: Namecheap, Porkbun.

Pick a short, throwaway name — you'll be typing it into signup forms a lot. Examples:
- `xy7m.com`
- `mailwall.app`
- `<your-handle>.email`

### 2. Move DNS to Cloudflare (skip if it's already there)

If you bought from somewhere else, [add the site to Cloudflare](https://dash.cloudflare.com/sign-up) (free plan), then update your registrar's nameservers to point at Cloudflare. Wait ~5 minutes for propagation.

### 3. Enable Email Routing

In the Cloudflare dashboard:
1. Pick your domain
2. Sidebar → **Email** → **Email Routing**
3. Click **Get started** and follow the prompts (Cloudflare adds the MX/TXT/SPF records automatically)
4. Verify your destination inbox (Cloudflare emails you a confirmation link)

### 4. Turn on catch-all

Email Routing → **Routes** tab → toggle **Catch-all address** → set the destination to your real email. Save.

That's it. Now any email to `*@yourdomain.com` forwards to your real inbox.

### 5. Tell whoknows about it

Open the whoknows popup → ⚙️ → **Alias mode** → pick **custom domain (bulletproof)** → enter your domain (e.g. `xy7m.com`).

From now on, every signup gets a unique address like `spotify@xy7m.com`. The address is structurally distinct per site — there's no `+` to strip, no dot pattern to recover. If you ever start getting non-Spotify mail to `spotify@xy7m.com`, Spotify leaked it. End of investigation.

## What about replying?

Cloudflare Email Routing forwards mail one-way (incoming only). If you need to *reply* from the alias, set up **send-as** in Gmail/Outlook (under Settings → Accounts → "Send mail as"). Cloudflare's docs walk through this. Skip it for v1 — most signup mail doesn't need a reply.

## What about deliverability?

Cloudflare hosts ~25% of the internet's DNS, so domains forwarded through Email Routing have very good reputation. You may occasionally see a major bank's signup form reject `@xy7m.com` because they only accept "common" providers — that's their problem, not Cloudflare's.

## Free alternatives (if you don't want to buy a domain)

- **DuckDuckGo Email Protection** — gives you `<random>@duck.com` aliases. DDG is the relay, so they technically see your mail. Free.
- **SimpleLogin free tier** — open source, 10 aliases. `<random>@simplelogin.com`.
- **addy.io free tier** — open source, ~10 aliases.

These all use a third-party relay (server in the path between your alias and your real inbox). The custom-domain approach avoids that — Cloudflare just forwards, no third-party storage of your mail content.

## Why this works against stripping

Every "tag-stripping" attack relies on the alias having a *recoverable base*:
- `you+spotify@gmail.com` → strip `+spotify` → `you@gmail.com` ✓
- `g.ayboy@gmail.com` → can't strip dots without breaking the address (Gmail dot-encoding survives, on Gmail)
- `spotify@xy7m.com` → no recoverable base. The whole local-part *is* the tag. Stripping anything makes the address invalid.

The math just works.
