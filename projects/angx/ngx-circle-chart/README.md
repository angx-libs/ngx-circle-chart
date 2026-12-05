# @angx/ngx-circle-chart

Beautiful, auto-scaling circle (doughnut) progress chart for Angular.

**[Live demo](https://angx-libs.github.io/ngx-circle-chart/)** · [npm](https://www.npmjs.com/package/@angx/ngx-circle-chart) · [Docs](https://coderabhi.in/ngx-circle-chart.html)

![Angular Circle Chart](https://raw.githubusercontent.com/angx-libs/ngx-circle-chart/master/src/assets/screenshot.png)

Built directly on [chart.js](https://www.npmjs.com/package/chart.js).

## Features

- Value label scales itself to fit the ring, at any size
- Optional gradient colouring along the progress arc
- Themeable colours, size and font
- Zoneless and SSR safe — no canvas work happens on the server
- Registers only the doughnut controller, not all of `chart.js/auto`
- Standalone component, no `NgModule` required

## Requirements

| | |
|---|---|
| Angular | 21 or 22 |
| chart.js | ^4.4.0 |

## Install

```bash
npm i @angx/ngx-circle-chart chart.js
```

`chart.js` is a peer dependency, so install it alongside.

## Usage

```ts
import { Component } from '@angular/core';
import { NgxCircleChartComponent } from '@angx/ngx-circle-chart';

@Component({
  selector: 'app-stats',
  imports: [NgxCircleChartComponent],
  template: `
    <circle-chart
      [value]="6"
      [maxValue]="8"
      color="#FF4040"
      bgColor="#FADADA"
      [gradientColoring]="true"
      [dimensionsInPixels]="200"
    />
  `,
})
export class StatsComponent {}
```

The chart updates automatically whenever an input changes — bind a signal and it follows.

## Inputs

| Input | Type | Default | Description |
|---|---|---|---|
| `value` | `number` | *required* | Current value. Clamped into `[0, maxValue]` for the arc. |
| `maxValue` | `number` | *required* | Value that represents a full circle. Negative values are treated as `0`. |
| `color` | `string` | `'#0076ff'` | Progress arc and value text. |
| `bgColor` | `string` | `'#e7e9ed'` | Background track, and (darkened) the `/maxValue` text. |
| `gradientColoring` | `boolean` | `false` | Fade the arc from `color` towards `bgColor`. |
| `dimensionsInPixels` | `number` | `45` | Width and height, in CSS pixels. |
| `fontFamily` | `string` | system stack | Font used for the centre label. |

A numeric input that is `null`, `undefined` or not a number — which is what a
binding holds while its data loads — is read as `0`, so the chart draws an empty
ring instead of failing.

## Migrating from 3.x

- **Angular 21+ is required**, and the workspace targets Angular 22.
- **`ng2-charts` is no longer needed.** It was a peer dependency and pulled `@angular/cdk` in with it. Unless you use them elsewhere:
  ```bash
  npm uninstall ng2-charts
  ```
- `value` and `maxValue` are now **required** inputs — the compiler will tell you if one is missing.
- New optional `fontFamily` input.
- Inputs are signal-based internally; template bindings are unchanged.

### Fixed in 4.1.0

- The centre label was measured against the wrong layout: its width was taken as
  the wider of the two runs rather than both side by side. Anything longer than
  about three characters overflowed the ring and was clipped — `8640/10000` at
  200px drew 240px of text into a 170px hole. Labels now fit at any value, and
  short labels sit a little larger in the ring because the fit is no longer
  skewed by the mismeasured box.
- A `value` or `maxValue` that was `null`, `undefined` or non-numeric produced
  `NaN`, and with `gradientColoring` on that reached `createLinearGradient`,
  which throws on non-finite numbers. A chart bound to data that had not loaded
  yet blew up mid-draw and rendered nothing. Such values now read as `0`.
- The label no longer leaves the font it measured with on the canvas context
  that chart.js reuses for its own drawing.

### Fixed in 4.0.0

- The chart never redrew when its inputs changed — it was built once in `ngAfterViewInit`.
- Every instance emitted `id="chart"` and `id="chart-foreground"`, so two charts on one page collided and the centre label was measured against the wrong element.
- The label colour helper dropped leading zeros (`#0f1e2d` darkened to the invalid `#51423`), silently breaking the `/maxValue` text.
- A `value` greater than `maxValue` produced a negative arc segment.
- Charts were never destroyed, leaking a chart.js instance per component.
- Canvas code ran during server-side rendering.
- The centre label is now genuinely centred rather than offset by a hard-coded fudge factor.

## Development

```bash
npm install
npm run build:lib   # build the package into dist/angx/ngx-circle-chart
npm start           # build the lib, then serve the demo app
npm test            # run the library unit tests
```

The demo app is deployed to GitHub Pages from `master` by `.github/workflows/deploy-demo.yml`.

## Support

If you like my work and feel like buying me a coffee, please feel free to do so:

[Buy Me A Coffee](https://buymeacoffee.com/er.abhishek)

## Author

Built and maintained by **Abhishek Singh**, a backend and AI engineer.

I also build **[AITranslate](https://aitranslate.in)** — it translates text, images and PDFs
across 132 languages and re-renders the result in place, so the fonts, colours and layout of the
original survive the translation. It has a REST API with credit metering if you need it inside your
own product.

- Website and projects — [coderabhi.in](https://coderabhi.in)
- Writing on backend, distributed systems and AI — [coderabhi.in/articles](https://coderabhi.in/articles/)
- [GitHub](https://github.com/asingh0601) · [npm](https://www.npmjs.com/~onlyabhishek) · [Twitter](https://twitter.com/only_abhishek)

## License

MIT © [Abhishek Singh](https://coderabhi.in)
