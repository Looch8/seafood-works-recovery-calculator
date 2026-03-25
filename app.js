const currency = new Intl.NumberFormat("en-AU", {
  style: "currency",
  currency: "AUD",
  minimumFractionDigits: 2,
});

const number = new Intl.NumberFormat("en-AU", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const inputs = {
  productName: document.getElementById("productName"),
  rawWeightKg: document.getElementById("rawWeightKg"),
  buyPricePerKg: document.getElementById("buyPricePerKg"),
  recoveryRate: document.getElementById("recoveryRate"),
  freightCost: document.getElementById("freightCost"),
  packingCost: document.getElementById("packingCost"),
  labourCost: document.getElementById("labourCost"),
  otherCost: document.getElementById("otherCost"),
  monthlyOverhead: document.getElementById("monthlyOverhead"),
  monthlySellableKg: document.getElementById("monthlySellableKg"),
  extraOverheadPerKg: document.getElementById("extraOverheadPerKg"),
  targetMargin: document.getElementById("targetMargin"),
  roundingStep: document.getElementById("roundingStep"),
};

const output = {
  heroBreakEven: document.getElementById("heroBreakEven"),
  heroNote: document.getElementById("heroNote"),
  sellableKg: document.getElementById("sellableKg"),
  wasteKg: document.getElementById("wasteKg"),
  rawSpend: document.getElementById("rawSpend"),
  directCosts: document.getElementById("directCosts"),
  overheadPerKg: document.getElementById("overheadPerKg"),
  overheadBatch: document.getElementById("overheadBatch"),
  trueCostPerKg: document.getElementById("trueCostPerKg"),
  batchCost: document.getElementById("batchCost"),
  pricingRows: document.getElementById("pricingRows"),
  recommendedPrice: document.getElementById("recommendedPrice"),
  recommendedDetail: document.getElementById("recommendedDetail"),
  formulaText: document.getElementById("formulaText"),
  calculationSummary: document.getElementById("calculationSummary"),
};

function readNumber(element) {
  const value = Number.parseFloat(element.value);
  return Number.isFinite(value) ? value : 0;
}

function safeDivide(value, divisor) {
  return divisor > 0 ? value / divisor : 0;
}

function roundUpToStep(value, step) {
  if (step <= 0) {
    return value;
  }

  return Math.ceil(value / step) * step;
}

function marginToPrice(costPerKg, marginPercent) {
  const marginDecimal = marginPercent / 100;
  if (marginDecimal >= 1) {
    return 0;
  }

  return safeDivide(costPerKg, 1 - marginDecimal);
}

function updateCalculator() {
  const productName = inputs.productName.value.trim() || "This product";
  const rawWeightKg = readNumber(inputs.rawWeightKg);
  const buyPricePerKg = readNumber(inputs.buyPricePerKg);
  const recoveryRate = readNumber(inputs.recoveryRate);
  const freightCost = readNumber(inputs.freightCost);
  const packingCost = readNumber(inputs.packingCost);
  const labourCost = readNumber(inputs.labourCost);
  const otherCost = readNumber(inputs.otherCost);
  const monthlyOverhead = readNumber(inputs.monthlyOverhead);
  const monthlySellableKg = readNumber(inputs.monthlySellableKg);
  const extraOverheadPerKg = readNumber(inputs.extraOverheadPerKg);
  const targetMargin = readNumber(inputs.targetMargin);
  const roundingStep = readNumber(inputs.roundingStep);

  const saleableKg = rawWeightKg * (recoveryRate / 100);
  const wasteKg = Math.max(rawWeightKg - saleableKg, 0);
  const rawSpend = rawWeightKg * buyPricePerKg;
  const directCosts = freightCost + packingCost + labourCost + otherCost;
  const landedBatchCost = rawSpend + directCosts;
  const baseOverheadPerKg = safeDivide(monthlyOverhead, monthlySellableKg);
  const totalOverheadPerKg = baseOverheadPerKg + extraOverheadPerKg;
  const allocatedOverhead = saleableKg * totalOverheadPerKg;
  const fullBatchCost = landedBatchCost + allocatedOverhead;
  const trueCostPerKg = safeDivide(fullBatchCost, saleableKg);
  const breakEven = trueCostPerKg;
  const targetPrice = marginToPrice(trueCostPerKg, targetMargin);
  const roundedTargetPrice = roundUpToStep(targetPrice, roundingStep);

  output.heroBreakEven.textContent = `${currency.format(breakEven)}/kg`;
  output.heroNote.textContent = `${number.format(recoveryRate)}% recovery from ${number.format(rawWeightKg)} kg raw input`;
  output.sellableKg.textContent = `${number.format(saleableKg)} kg`;
  output.wasteKg.textContent = `Waste: ${number.format(wasteKg)} kg`;
  output.rawSpend.textContent = currency.format(rawSpend);
  output.directCosts.textContent = `Direct costs: ${currency.format(directCosts)}`;
  output.overheadPerKg.textContent = `${currency.format(totalOverheadPerKg)}/kg`;
  output.overheadBatch.textContent = `${currency.format(allocatedOverhead)} allocated to batch`;
  output.trueCostPerKg.textContent = `${currency.format(trueCostPerKg)}/kg`;
  output.batchCost.textContent = `${currency.format(fullBatchCost)} full batch cost`;
  output.recommendedPrice.textContent = `${currency.format(roundedTargetPrice)}/kg`;
  output.recommendedDetail.textContent =
    `${number.format(targetMargin)}% margin target. Raw target ${currency.format(targetPrice)}/kg, rounded to ${currency.format(roundingStep)} steps.`;

  output.formulaText.textContent =
    `True cost/kg = (${currency.format(rawSpend)} raw + ${currency.format(directCosts)} direct) / ${number.format(saleableKg)} kg + ${currency.format(totalOverheadPerKg)} overhead/kg`;

  renderPricingRows(trueCostPerKg, targetMargin, roundingStep);
  renderSummary({
    productName,
    rawWeightKg,
    buyPricePerKg,
    saleableKg,
    recoveryRate,
    wasteKg,
    rawSpend,
    directCosts,
    landedBatchCost,
    baseOverheadPerKg,
    extraOverheadPerKg,
    totalOverheadPerKg,
    allocatedOverhead,
    fullBatchCost,
    trueCostPerKg,
    targetMargin,
    roundedTargetPrice,
  });
}

function renderPricingRows(costPerKg, targetMargin, roundingStep) {
  const marginLevels = [25, 30, 35, 40, 45];
  if (!marginLevels.includes(targetMargin)) {
    marginLevels.push(targetMargin);
  }

  marginLevels.sort((a, b) => a - b);

  output.pricingRows.innerHTML = "";

  marginLevels.forEach((margin) => {
    const price = marginToPrice(costPerKg, margin);
    const rounded = roundUpToStep(price, roundingStep);
    const row = document.createElement("tr");

    if (margin === targetMargin) {
      row.classList.add("highlight");
    }

    row.innerHTML = `
      <td>${number.format(margin)}%</td>
      <td>${currency.format(price)}/kg</td>
      <td>${currency.format(rounded)}/kg</td>
    `;

    output.pricingRows.appendChild(row);
  });
}

function renderSummary(values) {
  output.calculationSummary.innerHTML = `
    <p><strong>${values.productName}</strong> starts with ${number.format(values.rawWeightKg)} kg at ${currency.format(values.buyPricePerKg)}/kg. That gives a raw seafood spend of ${currency.format(values.rawSpend)}.</p>
    <p>At ${number.format(values.recoveryRate)}% recovery, the batch produces ${number.format(values.saleableKg)} kg of saleable product and leaves ${number.format(values.wasteKg)} kg in trim, frames, skin, or moisture loss.</p>
    <p>Freight, packing, labour, and other direct inputs add ${currency.format(values.directCosts)}, taking the landed batch cost to ${currency.format(values.landedBatchCost)} before store overhead is applied.</p>
    <p>Monthly operating cost is currently loading ${currency.format(values.baseOverheadPerKg)}/kg, plus ${currency.format(values.extraOverheadPerKg)}/kg extra for this item, for a total overhead rate of ${currency.format(values.totalOverheadPerKg)}/kg. That contributes ${currency.format(values.allocatedOverhead)} to this batch.</p>
    <p>The fully recovered cost is ${currency.format(values.fullBatchCost)} in total, or ${currency.format(values.trueCostPerKg)}/kg. To achieve a ${number.format(values.targetMargin)}% margin, the current rounded recommendation is <strong>${currency.format(values.roundedTargetPrice)}/kg</strong>.</p>
  `;
}

Object.values(inputs).forEach((input) => {
  input.addEventListener("input", updateCalculator);
});

updateCalculator();
