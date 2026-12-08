// keyready: affordability that looks at your cash as well as your salary.
// Pure functions only. Works in the browser (window.KeyReady) and in Node (require).

(function (root) {
  // Default assumptions. These mirror what a typical UAE online mortgage
  // calculator implies from its own outputs. They are estimates, not bank policy.
  const DEFAULTS = {
    stressRate: 0.06424,     // annual rate used to stress-test the loan
    maxDebtBurden: 0.5,       // share of monthly income that can go to all debt payments
    feeRate: 0.055,           // transfer, registration, agent and bank fees as share of price
    loanRounding: 500,        // loan amounts are rounded down to this step
    ltv: {                    // max loan as a share of the home price
      resident: 0.85,
      national: 0.85,
      nonResident: 0.75
    }
  };

  function presentValue(monthlyPayment, annualRate, months) {
    const r = annualRate / 12;
    if (r === 0) return monthlyPayment * months;
    return monthlyPayment * (1 - Math.pow(1 + r, -months)) / r;
  }

  function monthlyPaymentFor(loan, annualRate, months) {
    const r = annualRate / 12;
    if (loan <= 0) return 0;
    if (r === 0) return loan / months;
    return loan * r / (1 - Math.pow(1 + r, -months));
  }

  function roundDown(value, step) {
    return Math.floor(value / step) * step;
  }

  // Main calculation.
  // input: { residency, monthlyIncome, monthlyDebt, years, cashToday, monthlySavings }
  function calculate(input, overrides) {
    const a = Object.assign({}, DEFAULTS, overrides || {});
    const ltv = a.ltv[input.residency];
    if (ltv === undefined) throw new Error('Unknown residency: ' + input.residency);

    const months = Math.round(input.years * 12);
    const income = Math.max(0, input.monthlyIncome || 0);
    const debt = Math.max(0, input.monthlyDebt || 0);
    const cash = Math.max(0, input.cashToday || 0);
    const savings = Math.max(0, input.monthlySavings || 0);

    // 1) What your salary supports (the number most calculators show).
    const maxPayment = Math.max(0, income * a.maxDebtBurden - debt);
    const maxLoan = roundDown(presentValue(maxPayment, a.stressRate, months), a.loanRounding);
    const incomePrice = maxLoan / ltv;
    const incomeUpfront = incomePrice * (1 - ltv) + incomePrice * a.feeRate;

    // 2) What your cash supports: down payment + fees must come from savings.
    const cashShareOfPrice = (1 - ltv) + a.feeRate;
    const cashPrice = cash / cashShareOfPrice;

    // 3) The realistic number is the lower of the two.
    const realisticPrice = Math.min(incomePrice, cashPrice);
    const limitedBy = cashPrice < incomePrice ? 'cash' : 'income';
    const realisticLoan = realisticPrice * ltv;
    const realisticUpfront = realisticPrice * cashShareOfPrice;
    const realisticPayment = monthlyPaymentFor(realisticLoan, a.stressRate, months);

    // 4) Gap to the salary-based number, and how long savings take to close it.
    const cashGap = Math.max(0, incomeUpfront - cash);
    const monthsToClose = cashGap === 0 ? 0 : (savings > 0 ? Math.ceil(cashGap / savings) : null);

    return {
      assumptions: a,
      ltv,
      income: { maxPayment, maxLoan, price: incomePrice, upfront: incomeUpfront },
      cash: { available: cash, price: cashPrice, shareOfPrice: cashShareOfPrice },
      realistic: {
        price: realisticPrice,
        loan: realisticLoan,
        upfront: realisticUpfront,
        monthlyPayment: realisticPayment,
        limitedBy
      },
      gap: { cash: cashGap, monthsToClose }
    };
  }

  function fmtAED(n) {
    return 'AED ' + Math.round(n).toLocaleString('en-US');
  }

  // Plain-language explanation. Rule-based, so it runs with no API key.
  function explain(result) {
    const r = result;
    const lines = [];
    if (r.realistic.limitedBy === 'income') {
      lines.push('Your salary is the limit, not your savings. You can cover the cash needed for a home up to ' +
        fmtAED(r.income.price) + '.');
      const spare = r.cash.available - r.income.upfront;
      if (spare > 0) lines.push('You would still have about ' + fmtAED(spare) + ' left after the down payment and fees.');
    } else {
      lines.push('Your savings are the limit. Your salary could support a home of ' + fmtAED(r.income.price) +
        ', but your cash covers the down payment and fees for about ' + fmtAED(r.realistic.price) + '.');
      lines.push('To buy at the salary-based price you would need ' + fmtAED(r.gap.cash) + ' more in cash.');
      if (r.gap.monthsToClose !== null) {
        const yrs = (r.gap.monthsToClose / 12).toFixed(1);
        lines.push('At your current savings rate that is about ' + r.gap.monthsToClose + ' months (' + yrs + ' years).');
      } else {
        lines.push('Add how much you save each month to see how long that would take.');
      }
    }
    lines.push('Cash needed is ' + Math.round(r.cash.shareOfPrice * 1000) / 10 + '% of the price: ' +
      Math.round((1 - r.ltv) * 100) + '% down payment plus about ' + Math.round(r.assumptions.feeRate * 1000) / 10 + '% in fees.');
    return lines;
  }

  const api = { DEFAULTS, calculate, explain, presentValue, monthlyPaymentFor, fmtAED };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KeyReady = api;
})(this);
