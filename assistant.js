/* CampusNest – Smart Pricing Calculator + Quick Answers (no backend) */
(function () {
  const PRICING = {
    mainHouse: {
      label: "Main House (Gentlemen)",
      rent: 5500,
      deposit: 5500,
      availability: "All 5 rooms currently occupied.",
    },
    flat: {
      label: "Flat (Ladies)",
      rent: 5000,
      deposit: 5000,
      availability: "1 room currently available (Flat Room 2).",
    },
    dinner: {
      label: "Dinner plan (Mon–Fri, dinner only)",
      monthly: 600,
    },
  };

  function formatZar(n) {
    const v = Number(n) || 0;
    return (
      "R" +
      v.toLocaleString("en-ZA", {
        maximumFractionDigits: 0,
      })
    );
  }

  function qs(sel, root) {
    return (root || document).querySelector(sel);
  }

  function qsa(sel, root) {
    return Array.from((root || document).querySelectorAll(sel));
  }

  function compute({ accommodationKey, months, dinner, depositPlan }) {
    const acc = PRICING[accommodationKey] || PRICING.flat;
    const m = Math.max(1, Math.min(24, Number(months) || 1));
    const dinnerMonthly = dinner ? PRICING.dinner.monthly : 0;
    const monthlyTotal = acc.rent + dinnerMonthly;

    const depositDueNow =
      depositPlan === "split" ? Math.ceil(acc.deposit / 2) : acc.deposit;
    const depositBalanceLater = depositPlan === "split" ? acc.deposit - depositDueNow : 0;

    return {
      accommodationLabel: acc.label,
      rent: acc.rent,
      deposit: acc.deposit,
      dinnerMonthly,
      monthlyTotal,
      months: m,
      totalForPeriod: monthlyTotal * m,
      dueOnMoveIn: depositDueNow + monthlyTotal,
      depositDueNow,
      depositBalanceLater,
      availability: acc.availability,
    };
  }

  function answerQuestion(questionKey, computed) {
    switch (questionKey) {
      case "availability":
        return `Availability: ${computed.availability}`;
      case "movein":
        return `To move in, you pay the first month’s rent plus the deposit. With your selection, that’s ${formatZar(
          computed.dueOnMoveIn
        )} due upfront (${formatZar(computed.depositDueNow)} deposit + ${formatZar(
          computed.monthlyTotal
        )} first month).`;
      case "deposit":
        return `Deposit equals one month’s rent (${formatZar(computed.deposit)}). Rent must be paid in full every month—no shortfall. In one case only, the deposit may be paid in 2 monthly instalments (by prior agreement).`;
      case "pricing":
        return `Pricing (Rands): Flat (ladies) ${formatZar(PRICING.flat.rent)}/month + ${formatZar(
          PRICING.flat.deposit
        )} deposit. Main House (gentlemen) ${formatZar(
          PRICING.mainHouse.rent
        )}/month + ${formatZar(PRICING.mainHouse.deposit)} deposit.`;
      case "dinner":
        return `Optional dinner plan: Monday–Friday (dinner only) for ${formatZar(
          PRICING.dinner.monthly
        )} per month (in addition to rent).`;
      case "showers":
        return "Each room has its own shower. Shared areas are the kitchen and lounge (living space).";
      case "utilities":
        return "Water and electricity are included on a fair-use basis, plus Wi‑Fi and secure access.";
      case "visitors":
        return "Visitors are welcome between 10:00 and 22:00, maximum two at a time. No overnight stays.";
      default:
        return "Select a question to see an instant answer.";
    }
  }

  function init(root) {
    const acc = qs("[data-cn-acc]", root);
    const months = qs("[data-cn-months]", root);
    const dinner = qs("[data-cn-dinner]", root);
    const depositPlan = qs("[data-cn-deposit-plan]", root);
    const output = qs("[data-cn-output]", root);
    const qSelect = qs("[data-cn-question]", root);
    const qAnswer = qs("[data-cn-answer]", root);

    function render() {
      const computed = compute({
        accommodationKey: acc?.value,
        months: months?.value,
        dinner: Boolean(dinner?.checked),
        depositPlan: depositPlan?.value,
      });

      if (output) {
        output.innerHTML = `
          <div class="cn-assistant-kpis">
            <div class="cn-kpi">
              <div class="cn-kpi-label">Accommodation</div>
              <div class="cn-kpi-value">${computed.accommodationLabel}</div>
            </div>
            <div class="cn-kpi">
              <div class="cn-kpi-label">Deposit (equals 1 month rent)</div>
              <div class="cn-kpi-value">${formatZar(computed.deposit)}</div>
            </div>
            <div class="cn-kpi">
              <div class="cn-kpi-label">Monthly total</div>
              <div class="cn-kpi-value">${formatZar(computed.monthlyTotal)} <span class="cn-kpi-sub">(${formatZar(
          computed.rent
        )} rent${computed.dinnerMonthly ? ` + ${formatZar(computed.dinnerMonthly)} dinner` : ""})</span></div>
            </div>
            <div class="cn-kpi">
              <div class="cn-kpi-label">Due on move-in</div>
              <div class="cn-kpi-value">${formatZar(computed.dueOnMoveIn)} <span class="cn-kpi-sub">(deposit due now ${formatZar(
          computed.depositDueNow
        )}${computed.depositBalanceLater ? `; balance later ${formatZar(computed.depositBalanceLater)}` : ""})</span></div>
            </div>
          </div>
          <div class="cn-assistant-note">
            <strong>Policy:</strong> Rent is due in full every month—no shortfall. Deposit may in one case be paid in 2 instalments by prior agreement.
          </div>
        `;
      }

      if (qSelect && qAnswer) {
        qAnswer.textContent = answerQuestion(qSelect.value, computed);
      }
    }

    [acc, months, dinner, depositPlan, qSelect].forEach((el) => {
      if (!el) return;
      el.addEventListener("change", render);
      el.addEventListener("input", render);
    });

    render();
  }

  function boot() {
    qsa("[data-cn-assistant]").forEach((root) => init(root));
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();

