import { describe, expect, it } from 'vitest'
import { bundleOffsets } from './lineOffset'

type Coord = [number, number]

const A: Coord = [8.0, 50.0]
const B: Coord = [8.1, 50.1]
const C: Coord = [8.2, 50.2]
const D: Coord = [8.3, 50.3]
const E: Coord = [8.3, 50.0]

function slots(lines: Coord[][][]) {
  return bundleOffsets(lines).map(runs => runs.map(run => [run.coordinates, run.slot]))
}

describe('bundleOffsets', () => {
  it('keeps a line running alone on the stations', () => {
    expect(slots([[[A, B, C]]])).toEqual([[[[A, B, C], 0]]])
  })

  it('centers a bundle on the true path', () => {
    const [first, second, third] = bundleOffsets([[[A, B]], [[A, B]], [[A, B]]]).map(runs => runs[0].slot)

    expect([first, second, third]).toEqual([-1, 0, 1])
  })

  it('moves a line back onto the stations once it leaves the bundle', () => {
    expect(slots([[[A, B, C, D]], [[A, B]]])).toEqual([
      [
        [[A, B], -0.5],
        [[B, C, D], 0],
      ],
      [[[A, B], 0.5]],
    ])
  })

  it('keeps the order of lines when another line joins the bundle', () => {
    const [first, second, joining] = bundleOffsets([[[A, B, C]], [[A, B, C]], [[E, B, C]]])

    expect(first.map(run => run.slot)).toEqual([-0.5, -1])
    expect(second.map(run => run.slot)).toEqual([0.5, 0])
    expect(joining.map(run => run.slot)).toEqual([0, 1])
  })

  it('mirrors the slot of a line running against the bundle direction', () => {
    const [forward, backward] = bundleOffsets([[[A, B]], [[B, A]]]).map(runs => runs[0].slot)

    expect(forward).toBe(-0.5)
    expect(backward).toBe(-0.5)
  })
})
