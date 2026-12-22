# Calculator calibration — 2026-12-22

Version marker: `data-calculation-version="20261222.1"` in `index.html`.

## Heating

The 35 / 70 / 100 W/m² coefficients are explicitly interpreted as a preliminary
vertical-envelope and outside-air allowance for an intermediate floor at 21 °C
indoors, 0 °C outdoors and 2.8 m height. Horizontal exposure is added once using
the actual footprint. These coefficients are engineering assumptions, not a
RITE table or an empirically validated building model.

Roof, floor exposed to outside air, and ground-contact floor now have separate U
values. Good insulation uses CTE DB HE Annex E references; the middle profile
uses HE1 table 3.1.1.a references. For the old-building profile, the respective
assumptions are 1.80 / 1.60 / 1.50 W/m²K. These values do not certify compliance
or replace measured construction data.

Source: https://www.codigotecnico.org/pdf/Documentos/HE/DBHE.pdf

The ground temperature still uses the capped annual-air-temperature proxy.
This is not UNE-EN ISO 13370. Duplex roofs use only the upper floor; chalet roofs
use the upper footprint (or the lower footprint for a single storey), with the
ground footprint added separately. The formerly general detached-house option
now explicitly represents a one-storey flat-roof dwelling and includes both
horizontal losses. Ground and upper areas must agree with the total area.

Example at the existing Madrid design temperature of 0.3 °C: 100 m², good
insulation, intermediate floor = 3,450 W. Adding a flat roof with U=0.22 gives
455.4 W more, for 3,905.4 W total, instead of 8,418 W with the former fixed U=2.40.
This is an internally consistent preliminary estimate, not a project heat loss.

ACS remains a separately reported sizing reserve. A gas combination boiler's
24 kW minimum nominal class is explained separately from the calculated heating
load; useful ACS flow and minimum modulation still require manufacturer checks.

## Cooling and input checks

- Optional glazing left blank means automatic estimation; zero means no glass.
  Invalid negative dimensions are preserved and reported rather than erased.
- Two exterior facades require two distinct directions. The public 30 m² example
  now explicitly selects its single south facade; its 4.321 kW balance is unchanged.
- Quick cooling, detailed cooling and heating validate finite numeric values,
  blank inputs, occupant integers, bounds, geometry and selected options at the
  function boundary, including calls made through buttons or iframes.
- A failed calculation clears prior numbers, stored results, ACS sizing,
  print results and equipment suggestions.
- Cooling over an exposed floor now uses its climate/insulation U reference
  instead of 2.40 W/m²K. The existing solar and humidity model is retained.

## Verification

Install a supported Node.js version, then run `npm ci` and `npm test`.
The suite runs the real inline engine with its HTML controls under jsdom; no ads
or analytics are loaded. It covers heating with all three generator types,
independent UAΔT reference balances, all 52 cities and three insulation levels,
quick/detail equivalence, glazing/geometry cases, outdoor-air recovery scenarios
and rejection after a previous successful result.

This is calculation and DOM verification. It does not test rendered layouts,
browser-specific interactions, manufacturer output curves, or full compliance.
