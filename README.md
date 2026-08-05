# The Foundling Trials

A 25-minute Mandalorian-themed mental health check-in for ADHD middle schoolers.
Client plays on their device. You read the results on yours. No accounts, no app install.

## How a session works

1. Go to `/dash`, enter the passcode.
2. Type the client's initials or first name, hit **Generate code**.
3. Hand over the 5-letter code, or copy the direct link and text it. The link
   pre-fills the code so they just tap once.
4. They play. Your dashboard polls every 6 seconds, so answers appear as they go.
   You don't have to wait for them to finish.
5. Click the session for the full report. **Copy session note** gives you a
   plain-text summary to paste into your notes.

## The seven trials

| # | Trial | What it actually measures |
|---|-------|---------------------------|
| 1 | Systems Check | Mood, energy 0-100, sleep, somatic complaints |
| 2 | The Creed | Values sort, ranked top 3 of 9 |
| 3 | Hyperspace Jump | 64s of 4-4-4-4 box breathing, pre/post tension 1-10 |
| 4 | Bounty Board | Current stressors, client-rated severity 1-5 |
| 5 | Blaster Range | Go/no-go: reaction time, RT variability, commission + omission errors |
| 6 | Comms Channel | Three open prompts, plus the safety item |
| 7 | The Forge | One target, smallest first step, identified support person |

Every trial saves as it completes. If they bail at trial 4, you still see trials 1-3.

## The safety item

Trial 6 asks: *"Was anything this week too big to carry on your own?"*

**Yes** or **Kind of** does three things: shows them a warm screen naming 988 and 911,
tells them you'll bring it up so they don't have to start that conversation, and puts a
red **Flag** badge on the session in your dashboard.

This is a check-in tool, not a risk assessment. It surfaces a conversation starter. It
does not screen for suicidality and nothing about it is a substitute for you asking directly.

## The go/no-go numbers

Descriptive only. A 40-second browser game is not a CPT and the report says so on its face.
It's useful for two things: a talking point the kid actually enjoys, and week-over-week
drift for the same client. Don't put it in a diagnostic formulation.

## Passcode

Not recorded in this repo on purpose. Change it any time from the Supabase SQL editor:

```sql
select public.ft_admin_setpass('current-passcode', 'your-new-passcode');
```

Minimum 8 characters. It's stored bcrypt-hashed, never in the browser except as the
value you type (cached in localStorage so you aren't retyping it every session).

## Privacy

- **Use initials, not full names.** The label field is free text and it's the only
  identifier stored. Nothing forces you to use a real name and you shouldn't.
- All `ft_` tables have RLS on with zero policies. The browser key can't read, write,
  or enumerate anything directly. Every path goes through a security-definer function.
- Therapist functions verify a bcrypt passcode server-side before returning a single row.
- Supabase's free tier is **not** covered by a BAA. If you need HIPAA coverage for
  identifiable client data, that requires a paid Supabase plan with a signed BAA.
  Initials-only keeps this low risk, but that's your call to make, not mine.
- Delete any session from its report page. It's a hard delete.

## Stack

Next.js 15 / TypeScript / Tailwind 4 / Supabase Postgres. No dependencies beyond those.
The Supabase URL and publishable key are inline in `lib/db.ts` on purpose — publishable
keys are public by design and RLS is the actual boundary.

## Local

```bash
npm install
npm run dev      # localhost:3000, /dash for the therapist side
```

## Theming note

Mandalorian *flavor* only. No Disney artwork, logos, character names, or marks. The
helmet is a generic T-visor drawn in SVG. Keep it that way if this ever goes past your
own caseload.
