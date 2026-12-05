# Day 5 — Pelican on a Bike (Christmas Punk Stage Show)

Made for Day 5 of [Advent of AI Slop](https://advent-of-slop.quesma.com) (December 2026).

An animated four-act holiday punk rock theater show poking fun at the "pelican riding a bicycle" LLM SVG benchmark:

1. **Act I — The Benchmark Bike**: A fed-up, Santa-hat-wearing pelican rides a bicycle from left to right across the front of a closed velvet theater curtain, grumbling about square wheels and sore knees before crashing offstage.
2. **Act II — Backstage Scramble**: He sprints back on foot and slips between the gap in the curtains.
3. **Act III — Live Holiday Punk**: The curtains part to reveal a Christmas-decorated punk stage (garlands, tinsel, fairy lights, Christmas trees, amp wreaths, and a glowing *NO MORE BIKES!* marquee) fronted by the pelican on vocals, an octopus on drums, a shark on Flying-V guitar, and a crab on bass—animated in real time via Web Audio FFT bands to an original holiday punk anthem.
4. **Finale — Flying Free**: As the final chord rings out (*"Merry Christmas! I'm flying away!"*), the pelican drops the mic, spreads his wings, and soars off across the starry moonlit sky.

Live page: https://tmac1973.github.io/advent-of-slop-05-pelican-on-a-bike/

## Sources

- **Original song (`public/no-more-bikes.mp3`)**: Generated locally using [ACE-Step 1.5 XL SFT](https://github.com/ace-step/ACE-Step) (`ace-step-xl-sft`) served via [llama-toolchest](https://github.com/tmac1973/llama-toolchest) (initial `text2music` generation + `repaint` outro extension).
- **Visuals & stage SFX**: 100% bespoke inline SVG artwork, HTML5 Canvas particle/spotlight effects, and procedural Web Audio API sound effects (bike bell, crash, footsteps, curtain whoosh, mic drop, and wing flaps). No external image or audio assets.
- **Starter template**: [QuesmaOrg/advent-of-slop-template](https://github.com/QuesmaOrg/advent-of-slop-template).

## How it was made

- **Model**: Gemini 4
- **Agent**: Antigravity
- **Music model**: ACE-Step 1.5 XL SFT (`ace-step-xl-sft`) on local GPU (`compute2:3000`)
- **Tokens used**: ~75k total tokens across planning, lyrics drafting, ACE-Step API inspection/generation, TypeScript/SVG/Canvas implementation, visual QA, and deployment.

## Development

```sh
pnpm install
pnpm dev      # http://localhost:5173/
pnpm build    # typecheck and build to dist/
```
