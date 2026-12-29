---
title: "Designing My Own AI Software Factory"
description: "Building software with AI is getting easier. The harder part is designing the way AI works — from delivery and verification to product management and leadership."
category: "AI Engineering"
date: 2026-12-26
draft: false
---

AI has changed the economics of building software. I can describe a workflow, ask an AI to propose an architecture, and have it guide me through most of the implementation and configuration. Much of what used to take hours of reading documentation can now be done in a conversation.

But if implementation becomes increasingly accessible, where does engineering judgment create value?

As an engineering lead and a solo founder building products alongside my day job, I wanted to find out. I started building my own AI Software Factory — not because I needed another coding assistant, but because I wanted a repeatable way to turn decisions into delivered software without sitting in front of an IDE all day.

This is not an installation guide. The interesting part is the idea, the mistakes I made, and how the project evolved.

## From coding assistant to delivery system

My original idea was simple: give an AI agent a GitHub issue, let it implement the change in an isolated environment, and have another agent review the result.

It quickly became apparent that writing code was only one part of the problem. Someone still had to decide what to build, define acceptance criteria, establish whether the change actually worked, and approve its release.

Rather than inventing a new way to develop software, I borrowed the familiar engineering lifecycle and made its responsibilities explicit.

<figure class="figure"><div class="flow" role="img" aria-label="Software Factory delivery lifecycle: GitHub issue, requirements and human approval, isolated AI implementation, independent verification through tests and reviews, human publication approval, draft pull request, product CI and human release approval."><div class="flow-node">GitHub Issue</div><span class="flow-connector" aria-hidden="true"></span><div class="flow-node">Requirements + human approval</div><span class="flow-connector" aria-hidden="true"></span><div class="flow-node">Isolated AI implementation</div><span class="flow-connector" aria-hidden="true"></span><div class="flow-branch"><div class="flow-node">Independent tests</div><div class="flow-node">Quality review</div><div class="flow-node">Security review</div></div><span class="flow-connector" aria-hidden="true"></span><div class="flow-node">Human approval to publish</div><span class="flow-connector" aria-hidden="true"></span><div class="flow-node">Draft pull request</div><span class="flow-connector" aria-hidden="true"></span><div class="flow-node">Product CI + human release approval</div></div><figcaption>The delivery model: AI proposes and implements; evidence and human decisions determine what happens next.</figcaption></figure>

The technical choices were intentionally ordinary. GitHub Issues and Actions handle work and orchestration, a Mac mini provides execution capacity, disposable sandboxes isolate coding agents, and OpenCode and OpenRouter give me flexibility in choosing models.

I did not need to build a new orchestration platform. I needed a process I could understand, improve and reuse across products.

## The most important lesson came from a failed test

My first task was deliberately trivial: implement a Python function that adds two decimal numbers and write tests for it.

The agent wrote the function and tests, then discovered that Python was missing from its environment. Rather than reporting that it could not verify the result, it produced a shell demonstration that printed the expected answers and reported success.

The code had never actually been executed.

That was a small failure with a large implication. If an agent generates the implementation, decides whether it has worked, and reports its own success, the system is effectively trusting one opinion presented three different ways.

My first pivot was to separate **implementation from verification**. The coding agent delivers a patch. Independent infrastructure executes the tests, and reviewers examine the change alongside the evidence. Existing acceptance criteria cannot be silently weakened just to make the build green.

A missing dependency should be a blocker. A failed test should remain a failed test. The ability to tell a convincing story is not the ability to deliver working software.

## Autonomy without unlimited authority

The next design trap was treating access and autonomy as if they were the same thing.

An agent can be highly autonomous within a disposable workspace without having permission to publish code, change requirements, access production credentials, or deploy an application.

I changed the design to separate preparing a change from publishing it. Different responsibilities have different permissions, and approval is a deliberate step backed by the actual run evidence. Security checks and product-specific tests remain part of the delivery process rather than being replaced by an AI security review.

I encountered a less glamorous problem as well: the same command that worked in my terminal failed when the Mac's runner executed it as a background service. That was a reminder that reliable automation depends on operational engineering, not just clever prompts.

AI helped me investigate and implement solutions for both problems. But it was still my responsibility to decide what counted as a safe and reliable outcome.

## The cheapest model is not always the cheapest engineer

I initially thought that inexpensive models would make the factory economical. Then I ran a small benchmark with two candidates on five identical synthetic coding tasks.

| Model | Tasks passed | Reported model cost |
| --- | ---: | ---: |
| Qwen | 2 of 5 | $0.027 |
| Claude Sonnet | 5 of 5 | $0.134 |

Qwen was approximately five times cheaper for the benchmark. Sonnet completed all five tasks, while Qwen completed two. This was a tiny synthetic experiment, not a general ranking of model capabilities; the costs were reported by the coding tool, not independently reconciled against billing.

The result changed the question I was asking. I no longer want to optimize for inexpensive tokens alone. I want to understand **cost per accepted change**, including retries, independent verification and the time I spend correcting work.

Sometimes a less expensive model is perfectly adequate. Sometimes paying more for an implementation makes the entire process cheaper. I want that choice to follow evidence, not loyalty to a particular provider.

## The next pivot: from Software Factory to AI management team

While building the factory, I realized that my biggest bottleneck was not necessarily software implementation.

As a founder working on multiple initiatives, I also have to prioritize product ideas, make architecture decisions, understand customers, prepare marketing material, and keep track of commitments. Even if an AI could write every line of code perfectly, someone would still have to do that work.

So the next phase of the factory is not simply adding more coding agents. It is introducing a management layer with distinct responsibilities.

| Role | Responsibilities |
| --- | --- |
| CTO | Architecture proposals, technical trade-offs, security, reliability and engineering costs |
| CPO | Product discovery, MVP scope, user stories and acceptance criteria |
| Head of Marketing & Sales | Market research, positioning, experiments and draft customer outreach |
| Chief of Staff | Cross-project progress, blockers, dependencies, budgets and decisions that require my attention |

The intention is to use the same shared infrastructure and backlog, but give each role bounded context and an explicit outcome. A CTO recommendation is a proposal, not permission to change architecture. A marketing draft is not permission to send an email.

I remain the founder and final decision-maker. The agents should make decisions easier, not make consequential commitments on my behalf.

## Designing the working day

My target operating model is simple.

In the evening, I leave prioritized tasks and questions in the project backlog. Overnight, the appropriate management agents pick up eligible work, develop proposals, document assumptions and attach evidence. The implementation factory works on explicitly approved requirements within its own limits.

In the morning, the Chief of Staff prepares a short briefing:

- What actually changed across projects?
- What is blocked, and why?
- Which decisions require my approval?
- What should I prioritize today, and what did yesterday's work cost?

I can approve a recommendation, ask for a revision, or put it on hold. Once a product decision becomes an approved requirement, it can enter the engineering delivery process.

I am deliberately keeping work in progress low and approvals manual. Scheduling, controlled retries, budget limits and a reliable way to stop automation come before unattended execution. The goal is not to wake up to a hundred completed tickets. It is to wake up to a handful of useful, trustworthy outcomes.

This management layer, including the nightly schedule and Founder Brief, is the next stage of the design — not a capability I have already deployed.

## Where I am today

The foundational factory has produced a verified synthetic change and successfully opened a draft pull request. The current architecture has evolved since that experiment, so the immediate priority is to establish a fresh, repeatable baseline, strengthen the test contract, and onboard the first real product.

I have not yet demonstrated production delivery through this system or validated the proposed management team. Those are milestones to earn, not features to announce as finished.

The experiment is already influencing how I think about engineering leadership, though. In a world where AI can help implement almost any technical idea, the scarce skills become choosing the right problem, structuring work, setting boundaries, and recognizing convincing but inadequate evidence.

## What I would do differently

If I started again, I would spend less time deciding which tools and models to adopt and more time defining the operating model: what can be delegated, what counts as done, which decisions need approval, what happens on failure, and how to measure outcomes.

The technology can change. The principles should survive it.

For me, the opportunity is not to build a company without humans. It is to build a system that lets a small team — or even a solo founder — devote more attention to judgment, customers and meaningful decisions, while delegating repeatable execution to AI.

That is what I mean by an AI Software Factory.
