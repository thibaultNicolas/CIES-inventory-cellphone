import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { sortModelsByRecent } from "./model-sort"

function order(...names: string[]) {
  return sortModelsByRecent(names.map((name) => ({ name })), "Samsung").map((model) => model.name.trim())
}

describe("ordre des téléphones Samsung", () => {
  it("place les Z Fold et Z Flip du plus récent au plus vieux", () => {
    assert.deepEqual(order("Fold", "z Fold 7", "Z fold 8", "z Fold 2"), ["Z fold 8", "z Fold 7", "z Fold 2", "Fold"])
    assert.deepEqual(order("z flip", "z flip 7", "Z Flip 8"), ["Z Flip 8", "z flip 7", "z flip"])
  })

  it("garde les modèles A ensemble, avant les Z et les Note", () => {
    assert.deepEqual(
      order("note 9", "z Fold 7", "A8", "A17", "A16", "A37", "A36", "A54", "A55", "a56", "a57", "A71", "A72"),
      ["A72", "A71", "a57", "a56", "A55", "A54", "A37", "A36", "A17", "A16", "A8", "z Fold 7", "note 9"],
    )
  })

  it("place chaque Plus entre le Ultra et le modèle ordinaire", () => {
    for (const n of [20, 21, 22, 23, 24, 25, 26]) {
      assert.deepEqual(order(`s${n}`, `S${n} Plus `, `s${n} ultra`), [`s${n} ultra`, `S${n} Plus`, `s${n}`])
    }
    assert.deepEqual(order("S10e", "S10", "s10 plus"), ["s10 plus", "S10", "S10e"])
  })

  it("termine par la Note 8", () => {
    assert.deepEqual(order("note 8", "note 20", "note 9", "note 10"), ["note 20", "note 10", "note 9", "note 8"])
  })
})
