# Sakuga Send

**Paying a friend back for dinner, and every tap hits back.**

![Sakuga Send preview](preview.gif)

**Live demo:** [veraetogrex-portfolio.github.io/sakuga-send](https://veraetogrex-portfolio.github.io/sakuga-send/) · **Mockup:** [full-screen version](https://veraetogrex-portfolio.github.io/sakuga-send/mockup/sakuga-send.html) · **Film:** [autoplay](https://veraetogrex-portfolio.github.io/sakuga-send/?autoplay)

A bank Send money flow where every step answers with its own anime effect: the avatar pops, the amount slider smears, the split toggle splashes, hold-to-send charges and lands a manga impact, and the pieces gather into the receipt's check.

## Try it

1. **Send money** — the button squashes and the screen leaves as a smear.
2. **Theo** — pick who you pay back.
3. **Amount** — drag the slider (or focus it and use the arrow keys, Page Up/Down, Home/End).
4. **Split dinner at Nori** — the toggle sets the amount to your half, $86.00.
5. **Lift the guard**, then **hold** the button (mouse or Space) until the bar is full. Let go early and nothing is sent.
6. **Done** or the R key starts over.

## Use it

No build step. One library, included:

```
index.html       markup
style.css        styles
script.js        logic
sakuga-core.js   Sakuga VFX core — springs, the frame clock and the effects (puffs, bursts, speed lines, manga sound words)
SAKUGA-LICENSE   its MIT license
assets/          portraits and the dinner photo
```

Download the repo and open `index.html`, or copy the files into your project. Effects respect `prefers-reduced-motion`.

## License

MIT. `sakuga-core.js` is © 2026 Justin Finkelman, MIT (see `SAKUGA-LICENSE`).
