# Seafood Recovery Cost Calculator

Standalone browser calculator for pricing seafood products after:

- raw seafood purchase cost
- yield recovery
- direct batch costs
- monthly operating overhead allocation
- target margin and retail rounding

## Open In Browser

You can either:

1. Open `index.html` directly in your browser.
2. Or serve the folder locally:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Formula

True cost per saleable kg:

```text
((raw weight x buy price per kg) + direct costs + allocated overhead) / saleable kg
```

Where:

- `saleable kg = raw weight x recovery %`
- `allocated overhead = overhead per kg x saleable kg`
- `overhead per kg = monthly operating costs / projected monthly saleable kg`

Suggested selling price:

```text
true cost per kg / (1 - target margin %)
```
