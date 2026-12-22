# Landing page copy

## Hero

**Headline:** Cut LLM spend without sacrificing output quality.

**Subheadline:** Model your workload, compare provider prices, and estimate savings from smarter routing, prompt caching, and batch processing.

**Primary CTA:** Analyse my LLM stack

**Supporting line:** No login required. Review every assumption before trusting the estimate.

## Social proof concept

> **Mocked concept — not customer evidence.**  
> “A practical starting point for reviewing our model mix and API spend.”  
> Placeholder attribution: Engineering lead, B2B SaaS company.

Do not display this as a real testimonial. Replace it only with a permissioned quote from an actual user.

## How it works

1. Describe one or more workloads, or enter their request volume and token counts manually.
2. Review the model, token, caching, and batch assumptions.
3. Compare estimated monthly spend and possible optimisation levers.
4. Save a report only after seeing the result.

## FAQ

### Is my data stored?

The current prototype stores workload inputs in your browser's local storage. It does not currently provide server-side report storage or a secure cross-device save feature. Do not enter secrets, private prompts, customer data, or personally identifiable information.

### How accurate is this?

The result is an estimate based on the catalogue and assumptions shown in the app. Provider prices, cache rules, batch eligibility, context surcharges, and model performance can vary. Test candidate models against your own representative prompts before changing production traffic.

### Does the tool call an LLM?

The current build includes a parser and validation primitive for a future AI-assisted intake flow, but it does not call a live LLM provider yet. Manual workload entry and deterministic cost calculations work independently.

### Does the recommended cheaper model guarantee the same quality?

No. The current quality tiers are provisional and apply a broad tier across task types. They are not a guarantee of equivalent results. Run a task-specific evaluation before switching.

### What is the Meterline discount?

The prototype includes an illustrative 20% committed-capacity discount because the assignment asks for that assumption. It is not a quote, contract, or promise of savings. A real Meterline offer would need an actual workload and commercial review.
