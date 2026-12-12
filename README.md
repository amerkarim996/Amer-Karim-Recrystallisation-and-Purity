# Amer Karim · Recrystallisation and Purity

The percentage recovered, the least hot solvent a mass needs and what the mother liquor keeps, and the melting-point test for purity. In Arabic.

**Live:** https://amerkarim996.github.io/Amer-Karim-Recrystallisation-and-Purity/

## What it does

1. **The recovery.** `m_pure/m_crude × 100`: 7 g of crystals from 10 g of crude is 70%, with the 3 g lost named.
2. **The least hot solvent.** `V = m/S_hot × 100` from solubilities in grams per 100 mL, then the mass that stays dissolved on cooling, `S_cold × V/100`, so the expected yield follows: 10 g with solubilities of 5 and 0.5 needs 200 mL and gives back 9 g, a 90% yield.
3. **The melting-point test.** A sample counts as pure when its range is no wider than 2 °C and its nearest reading is within 2 °C of the literature value; the page says which of the two failed when it does.

Refused in Arabic: a zero crude mass, crystals heavier than the crude, a negative mass, a cold solubility that is not below the hot one, a reversed melting range, a range outside 0 to 400 °C, a zero literature value, and a non-numeric input.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
Recrystallisation.recovery(10, 7).percent                     // 70
Recrystallisation.solventAndYield(10, 5, 0.5).volumeMl        // 200
Recrystallisation.solventAndYield(10, 5, 0.5).recovered       // 9
Recrystallisation.meltingPoint(121, 123, 122).pure            // true
```

## Tests

```bash
npm test
```

The 11 tests cover the seventy per cent recovery, everything back with nothing lost, the least hot solvent with its mother-liquor loss, a bigger hot-to-cold difference recovering more, more solid needing proportionally more solvent, a narrow range near the literature value, a wide range called impure, a range far from the literature value, every refusal with its Arabic message, the library in a bare `vm` context, no duplicate id, and the page loading that same library without dividing by a hundred itself.

CI runs the suite on Node 18, 20 and 22 on every push.

MIT © Amer Karim
