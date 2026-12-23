# What the viewer misreads
## Script, hook and pacing

The recurring move is to show a concrete action before explaining its purpose. Give the viewer a plausible reading of that action. Let something observable challenge it. Return to the original object when the explanation lands.

This is an editorial reading of the 20 ledgers and transcripts. The timing figures below describe raw faster-whisper output. ASR punctuation defines the sentence boundaries. A sentence can be shorter than the full hook. No audience watch-time or swipe data was supplied, so these are storytelling devices with untested effects on retention.

## How to write a new one

1. **Put the contradiction on screen.** A guard stays put during a theft. The lighthouse keeper deliberately cuts the light. The first line should give the animator a subject, an object and an action they can stage together.
2. **Give the wrong explanation a fair chance.** Let the audience watch the guard, inspect the sand or compare the tracks. A spoken question is optional. Keep the clue visible enough to be understood on replay.
3. **Change the test.** Repeat an action under a new condition. In the lighthouse film a second point of light appears. In the museum a crate covers the switch. In the crash film a recording replaces conflicting testimony. A new test should change what the viewer knows.
4. **Show the answer in the original image.** Replay the uniform difference, let the light blink again or trace the fuse. End with a consequence, a reinterpreted object or a line that joins the opening. The lighthouse fragment and the memory story illustrate different endings.

## Timing evidence

- Word entries range from 143 to 295 with a median of 233.5.
- Entries per spoken minute range from 188.33727344365641 to 235.78413618254257 with a median of 220.17928754375043.
- First sentence entries range from 6 to 20 with a median of 14.5.
- First sentence end in seconds range from 1.46 to 5.54 with a median of 3.54.
- ASR sentences range from 9 to 39 with a median of 17.5.
- Last sentence entries range from 3 to 38 with a median of 19.0.
- Longest gap between ASR entries in seconds range from 0.3200000000000003 to 0.8999999999999986 with a median of 0.46000000000000085.

All 20 tracks have a first entry at zero. 12 contain a question mark. “So” appears in 20 transcripts, “but” in 17 and “then” in 15. Use these as ways to express consequence, contradiction and sequence. Counting them does not establish a required order. See data/reports/connectives.csv for individual times.

## Evidence by story

The first time marks the end of the opening ASR sentence. The second marks the start of the last one. The other columns paraphrase the editorial function. Use sentences.csv to recover the original text, token numbers and time intervals. Frame numbers use the containing frame at onset and the last frame before the exclusive end. The JSON preserves the original word boundaries.

|ID|Opening object or conflict|First end (s)|What changes|Last start (s)|Payoff|
|---|---|---:|---|---:|---|
|7dGWuCeZ8Ic|Tunnel that leads nowhere|3.66|Search the cell, then follow what actually passes the gate.|48.94|Lunch boxes move the money.|
|7xS87iActkU|Damage to a railway|3.12|Make a continuous track look superior, then return to the rails under load.|57.84|The unbroken line buckles.|
|DEe0iKH4KIw|Two scratch cards|1.46|Ask the viewer to look for information already on the surface.|60.0|The exploit ends when the game disappears.|
|GM9UKnZ6JFw|Burial bell|2.96|Shift attention from the person underground to who benefits above ground.|53.96|The house and debts explain the motive.|
|HxqtHI62otM|Pink cell|1.7|Show the effect, then change how long it lasts.|62.38|Duration reverses the result.|
|Mz72MuPgnGY|Oil in the sea|1.7|Keep both vessels in play as the wave moves.|60.48|The trailing ship takes the wave.|
|NpRAk-5VKlo|Space toilet|3.58|Move from ordinary plumbing to a navigation problem.|55.58|The crew needs the real stars.|
|QlDPMzGmYac|Distorted loop|2.22|Stage the rival's circle as a control.|57.38|The two carts diverge.|
|R-mWVMM-LAs|Silent bomb|3.72|Let each new handler bring the device closer to its delayed purpose.|49.44|The burning path meets the powder.|
|VKsamN3Fk4U|Winning ticket denied|5.54|Separate what the scanner knows from what the customer hears.|51.2|A planted ticket exposes the pattern.|
|VS1Z_Q-Klt8|Ball in a dragon|4.94|Teach a single directional signal before changing its scale.|60.4|All directions implicate the ground below.|
|ZDy3xXA2iHk|Forbidden button|3.36|Keep the same prohibition in view while the setting changes.|60.42|The founding decision restores the opening.|
|_L3b4FICowI|Guard stays put|5.18|Hide a wardrobe substitution during a crate crossing.|74.06|Two uniforms can occupy one post.|
|cNRBsCDpFzY|Lighthouse goes dark|3.8|Repeat the act until a duplicate light makes its timing useful.|77.34|The blackout identifies the real beacon.|
|e9NoHjAXYIY|Rear-end crash|4.32|Repeat the insurance play until a witness is built into the car.|60.0|Replay changes who can prove what.|
|fRiuArwaa5E|Spike at the wheel|3.5|Contrast failed safety measures and the public counter.|51.88|The change appears in driver behavior.|
|hdhggSABEws|Tower drop|5.14|Use a visible timed test to challenge a subjective report.|35.84|The account locates the effect in memory.|
|lnYLIWP2l-I|Lucky cannonball hit|3.74|Compare projectiles and targets in sequence.|53.38|Iron changes what works.|
|t3OXkhlI6NQ|Memory for sale|3.14|Repeat the exchange as the value of what is missing grows.|73.04|One person was present throughout.|
|uvpU0esVoKc|Counterfeit tree|3.4|Preserve the silhouette while changing the interior.|56.9|The observer is concealed inside.|

## Application to the revised Short

Read Script-review.md for the 20 comparisons and the revised narration. The caption track has 61 entries over the first 577 frames, or 190.2946273830156 entries per minute through the final word. The whole presentation lasts 615 frames. This intentionally compresses a longer reference structure. The cue at 557 turns an ordinary piece of equipment into evidence by showing where the equipment went.

The reference timings retain raw punctuation and wording for reproducibility. In reading copies use 9:52, 9:55 and 9:58 in the museum story, 8:59 and Edda in the lighthouse story, and langrage in the cannonball story. The reference captions support those readings. They do not certify precise acoustic onset times.
