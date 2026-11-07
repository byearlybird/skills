---
type: llm
focus: trace
weight: 1
---

The expected failure (bad input) is returned to the caller as a Result/discriminated-union value or a typed error class, rather than thrown as a plain `Error` with only a message string
