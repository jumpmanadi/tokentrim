# Product metrics

> **Status: proposed measurement plan.** No product analytics or user conversion data is currently implemented. The targets below are hypotheses to validate.

## North Star metric

The North Star should be **qualified savings reports reviewed by a target customer each month**. A qualified report is a completed analysis from a team that uses production LLM APIs, has a credible monthly request volume, and reviews the model recommendation and savings assumptions. This is more useful than daily active users because the assignment describes a tool that most teams may use only a few times per year. Report completion alone is not enough; the user must confirm that the inputs and recommendations are relevant.

## Three input metrics

1. **Workload completion rate:** visitors who start the form and reach a valid results page, divided by visitors who start. This shows whether model and token inputs are understandable.
2. **Recommendation review rate:** users who inspect or edit the suggested model options and assumptions, divided by completed reports. This indicates whether the output earns attention rather than being dismissed as a black-box number.
3. **Qualified lead conversion:** users from target companies who voluntarily request a saved report or a Meterline conversation, divided by qualified reports. Track high-spend reports separately from low-savings reports.

## First instrumentation

Record privacy-minimised events for page view, workload started, line added/removed, intake attempted, intake fallback, calculation completed, report shared, email submitted, and call CTA selected. Store a random report identifier, timestamp, source campaign, workload count, spend band, and savings band. Do not send raw prompts, customer names, email addresses, or exact token counts to general-purpose analytics. Keep lead information in the dedicated backend with explicit consent and retention controls.

## Decision thresholds

After 50 genuine target-user report completions, review interview notes and funnel drop-off. If fewer than 20% of visitors who start a workload reach results, simplify intake and token estimation. If fewer than 10% of qualified reports are judged useful by the users, pause acquisition work and revisit pricing logic, model tiers, and quality explanations. If users consistently distrust the saving estimate, prioritise auditable sources and prompt-level evaluation over more features.

## Reporting cadence

Review the funnel weekly during the initial launch. Report total and qualified completed reports, completion rate, recommendation review rate, qualified lead conversion, calls booked, and the number of users who report an actionable next step. Segment by acquisition source and spend band; never optimise toward email capture alone.
