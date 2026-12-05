import { describe, expect, it } from 'vitest';
import type { Chart } from 'chart.js';
import { createInnerTextPlugin, type InnerTextOptions } from './circle-inner-text';

/**
 * A 2d context stub good enough for the plugin: `measureText` returns a width
 * proportional to the pixel size parsed out of `ctx.font`, which is how a real
 * canvas behaves for a fixed font. It records every `fillText` so a test can
 * assert what would actually have been painted.
 */
function createContextStub() {
  const drawn: { text: string; x: number; width: number; size: number }[] = [];
  const stateLog: string[] = [];
  const widthPerChar = 0.6;

  const sizeOf = (font: string) => Number(/(\d+(?:\.\d+)?)px/.exec(font)?.[1] ?? 0);

  const saved: { font: string; fillStyle: string }[] = [];

  const ctx = {
    font: '10px sans-serif',
    fillStyle: '',
    textAlign: '',
    textBaseline: '',
    measureText(text: string) {
      return { width: text.length * sizeOf(this.font) * widthPerChar };
    },
    fillText(text: string, x: number) {
      const size = sizeOf(this.font);
      drawn.push({ text, x, width: text.length * size * widthPerChar, size });
    },
    save() {
      stateLog.push(`save:${this.font}`);
      saved.push({ font: this.font, fillStyle: this.fillStyle });
    },
    restore() {
      stateLog.push(`restore:${this.font}`);
      const previous = saved.pop();
      if (previous) {
        this.font = previous.font;
        this.fillStyle = previous.fillStyle;
      }
    },
  };

  return { ctx, drawn, stateLog };
}

/** A chart stub exposing only what the plugin reads. */
function createChartStub(ctx: unknown, size: number, innerRadius: number): Chart<'doughnut'> {
  return {
    ctx,
    width: size,
    height: size,
    getDatasetMeta: () => ({ controller: { innerRadius } }),
  } as unknown as Chart<'doughnut'>;
}

const baseOptions: InnerTextOptions = {
  value: '3',
  maxValue: '/8',
  valueColor: '#0076ff',
  maxValueColor: '#e7e9ed',
  fontFamily: 'sans-serif',
  baseSize: 43.2,

};

function draw(options: Partial<InnerTextOptions>, size: number, innerRadius: number) {
  const { ctx, drawn, stateLog } = createContextStub();
  const plugin = createInnerTextPlugin(() => ({ ...baseOptions, ...options }));
  plugin.afterDatasetsDraw?.(
    createChartStub(ctx, size, innerRadius),
    {} as never,
    {} as never,
    false,
  );
  const labelWidth = drawn.reduce((total, run) => total + run.width, 0);
  return { ctx, drawn, stateLog, labelWidth, holeDiameter: innerRadius * 2 };
}

describe('inner text plugin', () => {
  it('keeps a short label inside the hole', () => {
    const { drawn, labelWidth, holeDiameter } = draw({}, 45, 19.125);

    expect(drawn.map((run) => run.text)).toEqual(['3', '/8']);
    expect(labelWidth).toBeLessThanOrEqual(holeDiameter);
  });

  it('keeps a long label inside the hole', () => {
    // Before the fit box was corrected this drew ~240px of text into a 170px
    // hole, so '8640/10000' spilled over the ring and was clipped by the canvas.
    const { drawn, labelWidth, holeDiameter } = draw(
      { value: '8640', maxValue: '/10000', baseSize: 192 },
      200,
      85,
    );

    expect(drawn.map((run) => run.text)).toEqual(['8640', '/10000']);
    expect(labelWidth).toBeLessThanOrEqual(holeDiameter);
  });

  it('centres the label horizontally', () => {
    const { drawn, labelWidth } = draw({ value: '8640', maxValue: '/10000', baseSize: 192 }, 200, 85);

    expect(drawn[0].x).toBeCloseTo(100 - labelWidth / 2, 5);
    expect(drawn[1].x).toBeCloseTo(drawn[0].x + drawn[0].width, 5);
  });

  it('scales the label up with the chart', () => {
    const small = draw({}, 45, 19.125);
    const large = draw({ baseSize: 192 }, 200, 85);

    expect(large.drawn[0].size).toBeGreaterThan(small.drawn[0].size);
  });

  it('restores the font it measured with', () => {
    const { ctx, stateLog } = draw({}, 45, 19.125);

    // save() must happen before the first measurement, so no measuring font
    // escapes onto the context chart.js reuses for its own drawing.
    expect(stateLog[0]).toBe('save:10px sans-serif');
    expect(ctx.font).toBe('10px sans-serif');
  });

  it('draws nothing when the hole has no radius', () => {
    const { drawn } = draw({}, 45, 0);

    expect(drawn).toEqual([]);
  });
});
