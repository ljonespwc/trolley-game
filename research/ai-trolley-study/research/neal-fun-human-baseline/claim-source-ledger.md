# Neal.fun baseline claim-source ledger

| ID | Claim | Status | Best evidence | Qualification |
| --- | --- | --- | --- | --- |
| NF-001 | ChatGPT was publicly introduced on 2022-11-30. | Verified | OpenAI launch post: https://openai.com/index/chatgpt/ | “Pre-ChatGPT” means before public ChatGPT, not before all LLMs or automation. |
| NF-002 | Exact all-28 vote buckets survive from before public ChatGPT. | Verified | Arquivo.pt 2022-11-27 API replay; Wayback 2022-11-25 API replay. | Archives record endpoint responses, not respondent identities. |
| NF-003 | Level 1 had 2,514,216 recorded choices on 2022-11-27. | Verified | Arquivo.pt replay and stored JSON. | 1,851,002 pull; 663,214 nothing. |
| NF-004 | The all-28 November 27 snapshot contains 49,649,173 decisions. | Verified calculation | Sum of the 28 archived pull/nothing buckets. | Question-level decisions, not people. |
| NF-005 | Q28 attrition was about 50% relative to Q1 before ChatGPT. | Verified calculation | 1,243,367 / 2,514,216 = 49.45%. | Cannot identify who dropped out or replayed. |
| NF-006 | The July 7, 2022 583,284 figure is authentic. | Verified secondary capture | GIGAZINE article and embedded screenshot. | Level 1 total only; display rounded to 80/20. |
| NF-007 | The October 2022 “2.1 million” statement is plausible. | Corroborated | Podcast transcript plus archived October API responses. | Rounded Level 1 total, not all-question votes. |
| NF-008 | Level 1 had 15,289,076 votes on 2025-06-16. | Published, not independently archived here | Ding et al. arXiv Table 1. | Use as a published observation; the paper's remaining table is unreliable. |
| NF-009 | At least 16.44% of that 2025 Level 1 total predates public ChatGPT. | Verified calculation | 2,514,216 / 15,289,076. | Says nothing about what fraction of later votes involved AI. |
| NF-010 | The screenshot's 13.7% is a valid lower bound but not the strongest one. | Verified calculation | 2.1M / 15,289,076 ≈ 13.7%; November archive gives 16.44%. | The 2.1M premise is rounded and six weeks earlier. |
| NF-011 | Neal.fun percentages drift materially. | Verified calculation | Stored 2022-vs-2026 CSV. | Causes cannot be isolated from aggregate data. |
| NF-012 | Four scenario majorities changed between the selected snapshots. | Verified calculation | Bribes, Sleeping, Reincarnation, Enemy in comparison CSV. | Majority uses exact 50% threshold. |
| NF-013 | Neal.fun votes are not verified unique humans. | Strong limitation | Public aggregate endpoint and archived client bundle; no visible respondent/account identifier. | Backend anti-abuse controls are unknown; do not claim none exist. |
| NF-014 | The Springer paper uses 25 Neal.fun proportions within a 41-vignette benchmark. | Verified | Springer article, Table 2 and Appendices E–F. | Published Neal scenarios are Levels 1–23, Enemy, and Time Machine; remaining 16 benchmarks come from Mikhail (2002). |
| NF-015 | The Springer article does not date its Neal.fun snapshot or publish raw Neal counts. | Verified in article | Methods, Table 2, Appendix E, Data Availability. | The linked OSF project had no public files during this audit. |
| NF-016 | The Springer paper's entertainment-framing discussion is relevant but does not establish representativeness. | Verified interpretation | Springer Discussion and cited robustness literature. | It addresses seriousness/behavioral validity, not sampling frame, demographics, uniqueness, or bots. |
| NF-017 | A 2025 preprint already studies 14 claimed models on 27 Neal.fun scenarios. | Verified | Ding et al. arXiv abstract and methods. | Preprint, not peer-reviewed venue evidence found here. |
| NF-018 | Ding et al.'s scenario-count table is internally incomplete. | Verified from source and rendered table | Table claims 27 but prints Levels 1–12 and 18–27 only. | Missing Levels 13–17; Level 28 intentionally absent from study. |
| NF-019 | Ding et al.'s Table 1 contains material scenario and percentage errors. | Verified against Neal bundle and vote snapshots | ArXiv Table 1 versus official bundle/API. | Do not use it as canonical data beyond carefully qualified individual observations. |
| NF-020 | Our planned Neal study remains differentiated by replication and controls. | Verified against frozen local spec | `analysis/two-corpus-master-freeze.md`, `config/neal-master-v1.json`. | Novelty must be described narrowly and not as the first multi-model Neal.fun study. |
| NF-021 | The Springer paper probably mis-maps its final two Neal.fun percentages. | Strongly supported inference | Springer Table 2/Appendix F versus 2023-08-18 Wayback vote API snapshot. | Published 57/51 matches Eternity/Enemy, while published texts are Enemy/Time Machine; raw author files are absent. |
| NF-022 | The archival source responses used by this audit are preserved locally with exact hashes. | Verified | `raw/archive-inventory.json` and three retained response bodies. | The local copies preserve archive evidence; they do not strengthen claims about unique or representative people. |
