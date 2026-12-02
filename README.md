# weeklywin

Paste a week of AI call-handling logs. WeeklyWin writes the client report: calls answered, appointments booked, staff hours saved, revenue recovered and the next problem to solve.

Clients of an AI receptionist care about one thing: what did it do for me this week? Paste the call log and the client's own numbers (average job value, close rate, business hours) and WeeklyWin writes the weekly report that opens with the result, shows when calls were missed, and names the next problem worth solving. Runs in your browser.

## Run it

Open `index.html`. No build step, nothing leaves the browser.

## Tests

```bash
node test.js
```

The tests load the same logic the page runs (`core.js`, embedded in `index.html`) and check it against hand-computed cases, edge cases and the built-in sample.

## Scope

Outcomes: answered, booked, transferred, voicemail, missed. Money recovered is booked appointments x average job value x close rate, an estimate.
