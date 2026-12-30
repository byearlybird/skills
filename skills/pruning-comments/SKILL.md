---
name: pruning-comments
description: Rules for deleting and trimming code comments. Removes comments by default and keeps only what the code cannot say. Use when asked to prune, trim, strip or clean up comments, and on comments in code you have just written or changed.
license: Apache-2.0
metadata:
  author: nickrmurphy
---

# Pruning comments

Delete every comment unless it tells the reader something they could not work
out from the code, names, types and tests. A comment has to earn its place; the
code does not have to justify its absence.

## Scope

Prune only the files or diff you were asked about. Change comments only, never
code, so the diff is reviewable at a glance.

## Delete

- Restatements of the code, the name or the type signature.
- Doc comments that repeat parameter names and types.
- Section banners, dividers and end-of-block markers.
- Commented-out code.
- History and narration of your own edit (see below).
- Comments the code contradicts.
- TODOs with no ticket or clear condition.

## Keep

- Why: a constraint, tradeoff or rejected alternative.
- Workarounds, with a link to the upstream issue.
- Invariants, preconditions, units and ordering or race requirements.
- Warnings that code which looks wrong or removable is deliberate.
- Docs on exported API, trimmed to what the signature doesn't say.
- Comments that tools read: lint and type-checker directives, bundler
  annotations, pragmas, shebangs, license headers, JSDoc types in untyped files.

## History

A comment describes the code as it stands. If it only makes sense to someone
who saw an earlier version, it is history, and history belongs in the commit
message. It rarely announces itself, so look for:

- **Change verbs**: added, removed, moved, renamed, extracted, replaced,
  switched to, fixed, updated.
- **Time words**: now, no longer, anymore, still, previously, originally,
  currently, recently, as of, for now.
- **Comparatives**: new, old, improved, simplified, optimized, faster, safer,
  v2. Each implies a before.
- **Things that are gone**: a deleted function, a former name, "instead of X"
  where X is no longer in the code.
- **Bug stories**: "fixes the crash on empty lists", "handles the case that
  broke checkout".
- **Conversations**: per review, as discussed, as requested, a person's name.
- **Bare references**: a ticket ID, PR number, date or incident with no stated
  constraint.

These are cues, not a filter: "still holds the lock here" describes the
present. Apply the test, not the word list.

Some of these hide a fact that is still true. Keep the fact and drop the story:

```ts
// Fixed: crashed when the cart was empty.
// Switched to a Map per review.
// Now debounced, the old handler was too slow (PERF-88).
```

```ts
// The cart may be empty.
// Map, not object: keys are user input.
// Debounced: each call re-indexes the catalog.
```

If no present-tense fact is left once the story is gone, delete the comment.

A rejected alternative is not history. "Not a regex: input can nest" warns the
next reader off an option they might try. "Replaced the regex" only reports
that someone once did.

## Rewrite what you keep

State the fact in the present tense, in as few words as carry it.

## When unsure

- Unsure whether the code already says it: delete.
- It gives a reason you can't confirm from the code: keep. That is the
  information only a comment can hold.

## Before finishing

- Does each remaining comment say something the code can't?
- Is each one true of the code as it stands?
- Would each make sense to someone who never saw an earlier version?
- Is the diff comments only?
