---
title: "How I think about reliable agentic workflows"
description: "Why orchestration, boundaries, and evaluation matter more than the model."
category: "Architecture"
date: 2026-12-26
draft: true
---

An agentic workflow is still a software system. It must handle failures, preserve important state, and produce results that can be evaluated.


## Start with the boundaries

I would use deterministic code for permissions, state transitions, and validation. Models are useful when a task requires interpretation or judgment, but their output should be checked before it triggers important side effects.

That distinction is the foundation for building workflows that are maintainable, testable, and genuinely useful.
