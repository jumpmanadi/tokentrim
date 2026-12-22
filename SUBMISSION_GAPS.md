# Submission gaps

This checklist distinguishes prototype functionality from requirements not yet present. Do not mark an item complete until it is implemented and verified.

## Required MVP functionality

- [ ] Live server-side plain-English LLM intake with structured output and schema validation.
- [ ] Intake wired to the page, with inferred fields shown for user review/editing before calculation.
- [x] Multi-line manual workload input and local persistence.
- [ ] Accurate current model coverage and official pricing validation for each provider.
- [ ] Task-specific quality tiers supported by public benchmarks/provider documentation.
- [x] Deterministic cost engine with sequential savings levers and unit tests.
- [ ] Lead capture backed by a real database and transactional email.
- [ ] Abuse protection: per-IP rate limits, input limits, provider timeout, and a hard daily spend cap below $5.
- [ ] Unique public report URLs with personal information removed from public views.
- [ ] Dynamic Open Graph image and X/Twitter card tags.
- [ ] High-savings Meterline CTA and honest low-savings messaging.
- [ ] Mobile Lighthouse targets: performance 85+, accessibility 90+, best practices 90+.

## Required root deliverables

- [x] README.md
- [x] ARCHITECTURE.md
- [ ] BUILD_LOG.md — six truthful dated entries matching real work and Git history.
- [ ] RETRO.md — answer the five questions from actual development experience.
- [x] TESTS.md
- [x] .github/workflows/ci.yml — now runs lint, type-check, tests, and build; confirm the latest GitHub Actions run is green.
- [ ] PRICING_SOURCES.md — verify exact per-model URL, price, modifiers, and checked date immediately before submission.
- [ ] MODEL_TIERS.md — benchmark-backed, task-specific evidence for every placement.
- [x] PROMPTS.md — documents the current parser prompt; expand after a real provider integration exists.
- [ ] GTM.md — 300–700 words, evidence-based.
- [ ] UNIT_ECONOMICS.md — 300–700 words with explicit assumptions and math.
- [ ] CUSTOMER_CONVERSATIONS.md — notes from three genuine 10–15 minute conversations; never invent quotes.
- [ ] LANDING_COPY.md — hero, CTA, clearly labelled mock social proof, five FAQs.
- [ ] METRICS.md — 200–500 words with North Star and instrumentation.
- [ ] Three genuine screenshots and a recorded demo.
- [ ] Public deployed URL.
- [ ] At least five distinct commit dates inside the six-day assignment window, where applicable.

## Integrity

The assignment says customer conversations must be real and the build log is compared with Git history. Do not fabricate interviews, quotes, hours, dates, or commit history. Document real work as it happens.
