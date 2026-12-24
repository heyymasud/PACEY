import { expect, test } from "vitest";
import { hrChartShape } from "./hr-chart";

const hr = (perMinute: (number | null)[]) => ({ perMinute, limits: [114, 133, 152, 170, 190], avgBpm: 125, maxBpm: 154 });

test("menit berurutan di zona yang sama menjadi satu bidang; patokan = batas zona target", () => {
  const shape = hrChartShape(hr([100, 120, 130, 140, 120]), 2);
  expect(shape?.bands).toEqual([{ zone: 1, x: -12.5, width: 25 }, { zone: 2, x: 12.5, width: 50 }, { zone: 3, x: 62.5, width: 25 }, { zone: 2, x: 87.5, width: 25 }]);
  expect(shape?.guides.map(({ bpm }) => bpm)).toEqual([115, 133]);
  for (const { y } of shape?.guides ?? []) expect(y > 0 && y < 100).toBe(true);
});

test("detak yang hilang memutus garis dan bidangnya", () => {
  const shape = hrChartShape(hr([120, 121, null, 122, 123]), null);
  expect(shape?.line.match(/M/g)).toHaveLength(2);
  expect(shape?.bands).toHaveLength(2);
  expect(shape?.guides.map(({ bpm }) => bpm)).toEqual([120, 123]);
});

test("detak rata, tanpa batas zona, dan ride sangat pendek", () => {
  expect(hrChartShape({ ...hr([120, 120]), limits: [] }, 2)).toMatchObject({ bands: [], guides: [{ bpm: 120 }] });
  expect(hrChartShape(hr([120, 120]), null)?.line).not.toContain("NaN");
  expect(hrChartShape(hr([120]), 2)).toBeNull();
  expect(hrChartShape(hr([120, null, 121]), 2)).toBeNull();
  expect(hrChartShape(hr([]), null)).toBeNull();
});
