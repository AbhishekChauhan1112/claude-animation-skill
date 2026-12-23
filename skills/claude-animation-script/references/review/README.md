# Speech review

All 20 original 48 kHz tracks were transcribed again using the multilingual faster-whisper small model with English selected and previous-text conditioning disabled. The original model used small.en. The two passes are related and may share mistakes. The JSON files here preserve the second pass. The original 4,557 entries and their timings remain unchanged in the reference archive.

I checked all 30 differences from case and punctuation normalized sequence alignment against visible captions. See caption-decisions.csv and the matching rows of variants.jpg. The independent start and end fields refer to the candidate text only. Empty text indicates a deletion with neighboring context times. The edited folder contains reading copies, including clock formatting and caption-supported spellings. The word “langrage” describes the improvised ammunition. The lighthouse keeper is Edda.

The 22 original zero-duration words are visible at or near the recorded times in timing.jpg, ordered as in second-pass.csv. Each row shows the nearby earlier, central and later caption. This confirms their presence in the picture. A displayed caption can lead or trail speech. The short-window rechecks returned 12 unique positive intervals, 8 zero-duration results and 2 ambiguous matches. No duration has been invented or silently substituted.

The captions folder pairs one visible caption sample per original word midpoint with its index and raw text. Neighboring words can share captions. No manual listening certification or exact acoustic boundary claim is made. Raw timing distributions in the script report are maintained separately from spelling corrections.

I also checked the 33 flagged number entries in numbers.png in the order they appear in review.csv, excluding invalid durations. They include the two parts of 10,000. For the 200 steps, the separate two-hundred.png shows the transition from “climbs two” to “hundred”. The 8:59 watch reading is in row 23, counting from zero. No caption correction changes the raw pacing figures.

## Reconciled word timings

word-timings contains a separate candidate sequence of 4,557 entries. All 20 tracks have positive durations and no overlapping word intervals. The original timing remains for 4,535 entries. For the 22 flagged cases I selected a matching spoken token with positive duration inside the unoccupied interval between its original neighbors. Fifteen intervals came from a second full-track decode, one from a small.en excerpt, and six from base.en excerpts. The source field names each timing method. The probability field refers to the original recognition, not the replacement boundary. timing-candidates.csv includes alternatives that can overlap their neighbors and is only a review log. The raw and candidate times are model output.
