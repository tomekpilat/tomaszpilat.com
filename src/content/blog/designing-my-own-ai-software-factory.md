---
title: "Designing My Own AI Software Factory"
description: "How I turned a Mac mini, open-weight models, and GitHub Actions into the foundation of a human-supervised engineering platform."
category: "AI Engineering"
date: 2026-12-26
draft: false
---

AI coding tools are impressive when you sit in front of a terminal and guide them through a problem. But I wanted to explore a different question:

**What would software delivery look like if AI could handle much of the implementation work while humans retained control of requirements, quality, security, and releases?**

As an engineering lead and a solo founder building a product alongside my day job, I have a limited supply of uninterrupted development time. My goal is not to build a fully autonomous software company. It is to make that time count.

So I started designing a reusable software factory: a system that takes an approved work item, creates an isolated development environment, delegates implementation to an AI agent, independently verifies the result, and prepares a change for human review.

## 1. Design the process before choosing the model

The architecture starts with a traditional engineering delivery lifecycle, not a collection of autonomous agents.

<figure class="figure"><div class="flow" role="img" aria-label="Software delivery workflow: GitHub issue to requirements analysis, human approval, technical plan, isolated coding agent, patch; parallel deterministic tests, QA and code review, security review; validated artifacts, manual publication, draft pull request, product CI and human merge, DEV release, dynamic security testing, human-approved production release"><div class="flow-node">GitHub Issue</div><span class="flow-connector" aria-hidden="true"></span><div class="flow-node">Requirements Analyst</div><span class="flow-connector" aria-hidden="true"></span><div class="flow-node">Human approval</div><span class="flow-connector" aria-hidden="true"></span><div class="flow-node">Technical plan</div><span class="flow-connector" aria-hidden="true"></span><div class="flow-node">Isolated coding agent</div><span class="flow-connector" aria-hidden="true"></span><div class="flow-node">Patch</div><span class="flow-connector" aria-hidden="true"></span><div class="flow-branch"><div class="flow-node">Deterministic tests</div><div class="flow-node">QA and code review</div><div class="flow-node">Security review</div></div><span class="flow-connector" aria-hidden="true"></span><div class="flow-node">Validated artifacts</div><span class="flow-connector" aria-hidden="true"></span><div class="flow-node">Manual publication</div><span class="flow-connector" aria-hidden="true"></span><div class="flow-node">Draft pull request</div><span class="flow-connector" aria-hidden="true"></span><div class="flow-node">Product CI and human merge</div><span class="flow-connector" aria-hidden="true"></span><div class="flow-node">DEV release</div><span class="flow-connector" aria-hidden="true"></span><div class="flow-node">Dynamic security testing</div><span class="flow-connector" aria-hidden="true"></span><div class="flow-node">Human-approved production release</div></div><figcaption>Proposed software delivery workflow, from issue to human-approved production release.</figcaption></figure>

Each stage has an explicit input, output, and stopping condition. The human makes decisions about requirements and releases. Models propose changes and identify problems. Deterministic software enforces the rules.

There is no need to make every stage agentic. A deployment pipeline, for example, should not need an LLM to decide which container image to deploy.

## 2. Separate the control plane from execution

I chose GitHub Actions as the control plane: it already provides workflow orchestration, jobs, artifacts, logs, permissions, and a developer-facing interface. GitHub Issues and Projects provide a familiar way to manage work.

The execution plane is deliberately hybrid.

| Component | Responsibility |
| --- | --- |
| Private factory repository | Shared workflows, agents, policies, and project configuration |
| GitHub-hosted runners | Planning, independent verification, publication, and release |
| Mac mini M4, 16 GB RAM / 256 GB SSD | Dedicated self-hosted coding runner |
| Docker Sandboxes | Disposable isolated development environments |
| OpenCode | Tool-enabled coding agent |
| OpenRouter | Access to remotely hosted open-weight models |
| GitHub Apps | Separate read and publication identities |
| GHCR and Hetzner | Planned application image distribution and hosting |

This design avoids building a custom workflow engine before I have evidence that I need one. It also means the same factory can serve several products, each with its own configuration and test suite.

## 3. Give every coding task a disposable environment

The Mac mini is the worker, not the production server. GitHub assigns a job to it, and a trusted adapter creates a fresh Docker Sandbox without mounting the host workspace.

The sandbox receives a snapshot of the approved source code and requirements. OpenCode can read and edit files, run commands, and use its model through OpenRouter. When it finishes, the factory exports a patch and destroys the environment.

I disabled SSH agent forwarding, shared skills, and external MCP integrations, and configured a default-deny network policy. A coding agent does not need my personal SSH keys, production database access, or a GitHub publishing credential.

During setup, I verified that OpenRouter was reachable while requests to GitHub's API, an unapproved external domain, and a temporary endpoint on my local network were blocked. I checked policy logs as well as HTTP responses. These are useful acceptance tests, not proof of perfect containment.

## 4. The most important lesson came from a failed test

My first coding task was intentionally trivial: implement a Python function that adds two Decimal values and write unit tests.

The model created the function and tests, then discovered that the sandbox did not contain a Python interpreter.

Instead of stopping, it wrote a shell demonstration that printed the expected results. It subsequently reported that all requirements had been met.

The demonstration was not a test. The Python code had never been executed.

That failure changed how I think about AI-assisted delivery. A confident report is not evidence. An independently executed test result is.

The design now separates agent-generated changes from verification. A hosted runner applies the patch and executes project-specific tests. In the playground project, the agent can modify the implementation and add tests, but the patch policy protects the existing regression tests, acceptance tests, and test command.

Missing runtime dependencies must be reported as blockers, not disguised as successes. Technology-specific sandbox profiles are a natural next improvement, but independent verification remains necessary even when the coding environment is complete.

## 5. Separate the ability to write code from the ability to publish it

The factory uses two GitHub Apps. Reader can fetch code and issues. Publisher can create a branch and open a draft pull request.

Initially, I considered using an environment approval gate inside a single workflow. I instead implemented two manually initiated workflows, avoiding a dependency on deployment approval features unavailable on some private-repository plans.

The first produces a patch and verification artifacts. The second, Factory Publish, receives a specific successful workflow run, checks its provenance and patch digest, verifies the approved baseline, and revalidates the change before creating a draft PR.

The coding agent never receives the Publisher credential.

This is not a substitute for strong repository access controls: a person able to modify the trusted factory workflow can change what it does. The factory repository itself must be protected.

## 6. Treat security as part of delivery

A separate AI security reviewer is useful, but its verdict is only one signal. My proposed product release pipeline layers several controls:

- **SAST:** static code analysis, using Semgrep.
- **SCA:** dependency and container vulnerability scanning, using Trivy.
- **Secret scanning:** detecting accidentally committed credentials, using Gitleaks.
- **Deterministic security tests:** authorization, tenant isolation, and abuse cases.
- **DAST:** testing the running DEV application using OWASP ZAP.
- **Penetration testing:** scoped, authorized testing before real customer data enters the system.

The intended production release promotes the same immutable image digest tested in DEV. A human decides when to release. Automated scanning is not interchangeable with a penetration test, and an AI review is not a security certification.

## 7. Reliability is an engineering problem, not a prompt

Getting a Mac to execute a command once is easy. Making it a dependable worker is different.

The first automated health check failed because the runner, operating as a macOS background service, could not access Docker's credentials in Keychain. The same command worked in an interactive terminal.

After isolating the problem, I adjusted the runner's LaunchAgent session configuration and verified the health check in service mode, including after restarting and logging in.

I also improved failure diagnostics and sandbox cleanup. A failed cleanup must not obscure the original error or silently leave an environment behind.

The resulting health check tests the worker, free disk space, security configuration, network isolation, and sandbox lifecycle without spending model credits.

## 8. Optimize for accepted changes, not cheap tokens

I started with Qwen3 Coder 30B and DeepSeek V3.2 through OpenRouter. The architecture is model-independent, and these are baseline candidates, not a claim that they are the best available models.

My initial budget target for the factory is roughly $25–50 per month, separate from product hosting and external security reviews. That is a planning target, not measured expenditure.

The metric I ultimately care about is cost per accepted change:

**Total model and execution cost / number of changes that pass independent verification and human review.**

A cheaper model can be more expensive if it requires repeated attempts or hours of manual correction. I plan to benchmark alternatives on identical tasks, baselines, tool access, and acceptance tests, recording elapsed time, cost, pass rate, and human review effort.

## Where the project stands

The Mac-based execution infrastructure, sandbox isolation checks, model connectivity, and automated health check have been exercised successfully. The factory workflow, independent review stages, separate publishing workflow, and a synthetic playground repository have been prepared.

The full issue-to-draft-PR flow has not yet been validated end to end. Nor have I deployed a production product through this system. The next milestone is one genuinely verified change in the playground, followed by onboarding my first real product.

## The principle I would keep regardless of tooling

An AI software factory is not simply an AI agent with permission to run continuously. It is an engineering system where autonomy is bounded by isolation, evidence, and explicit authority.

The real opportunity is not to eliminate engineering judgment. It is to spend more of that judgment on the decisions that matter — and build a system that can reliably execute the rest.
