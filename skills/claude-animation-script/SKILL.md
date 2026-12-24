---
name: claude-animation-script
description: Develop original visual mystery ideas, hooks, scripts and timed shot plans from a 20-short pacing study. Use for writing or revising animation narration before recording and after timing checks.
---

# Write the reveal
For V2, read the sibling production ENGINE.md. Propose stories grounded in the available sets and actions. Name the contact, expression and lens purpose for each beat. Separate the planned full cut list from the compiled prefix.
Read the production skill’s WORKFLOW.md before handoff. Record the earliest permissible payoff frame and every clue’s state. Audition the actual take with captions hidden. Resolve ambiguous verbs, names, amounts and negations before locking the calibration series.

Use this directory as S. Read references/SCRIPT_FORMULA.md, Script-review.md and stories.csv. For a specific timing question consult sentences.csv, connectives.csv, Script-deltas.csv and review/README.md. The transcripts are uncertain ASR evidence. Never recycle dialogue or present inferred retention as watch-time data.

1. Get the intended duration, topic constraints and language from the conversation. Subtract planned silent action time. Run `python "$S/scripts/budget.py" SPOKEN_SECONDS`. It scales the actual minimum, median and maximum observed token rates. Treat the result as an estimate, especially for other languages.
2. Before generating ideas, if only the duration is known, run `python "$S/scripts/topics.py"`, show all 120 numbered topics in chat, and wait for the user's number, name or custom topic. Skip this menu for a supplied topic, a specific story, a revision or an explicit request to choose for them. Keep the duration and selected topic. Offer distinct original ideas within the chosen topic. Give each a visible opening contradiction, the viewer's likely explanation, an object that can be tested and a final shot that changes the meaning of the opening. Let the user choose unless already directed.
3. Draft backwards from that last image. Put actor, object and unexpected action together immediately. Each test should change what the audience can infer. Remove interchangeable repeats, invisible explanations, introductions and recaps. Give a longer short more evidence, a shorter one fewer tests. Keep the crucial clue visible before explaining it.
4. Write only speakable text to JOB/script.txt. In JOB/beats.md map each phrase to the belief before and after it, physical action, eye target, prop contact, camera destination, sound and reveal. Compare opening and ending against the closest examples in stories.csv. Run `python "$S/scripts/lint_draft.py" JOB/script.txt SPOKEN_SECONDS`. Explain meaningful outliers and revise. The lint uses whitespace words and punctuation.
5. After local speech, repeat lint using measured speech duration. Audition pauses, mark uncertain words and verify the reveal lands after the clue. Update beats.md with inclusive start and exclusive end frames, then cuts.json with ascending integer shot starts beginning at zero. Return to claude-animation-skill.
