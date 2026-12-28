const fmt = (n) =>
  Number(n || 0).toLocaleString("th-TH", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(`tab-${btn.dataset.tab}`).classList.add("active");
  });
});

function calcThaiTax(netIncome) {
  const brackets = [
    [150000, 0],
    [300000, 0.05],
    [500000, 0.1],
    [750000, 0.15],
    [1000000, 0.2],
    [2000000, 0.25],
    [5000000, 0.3],
    [Infinity, 0.35],
  ];
  let tax = 0;
  let prev = 0;
  for (const [limit, rate] of brackets) {
    if (netIncome <= prev) break;
    const taxable = Math.min(netIncome, limit) - prev;
    tax += taxable * rate;
    prev = limit;
  }
  return tax;
}

function updateSalary() {
  const monthly = +document.getElementById("sal-monthly").value || 0;
  const bonus = +document.getElementById("sal-bonus").value || 0;
  const extraDeduct = +document.getElementById("sal-deduct").value || 0;
  const pvdPct = +document.getElementById("sal-pvd").value || 0;

  const annualIncome = monthly * 12 + bonus;
  const expenseDeduct = Math.min(annualIncome * 0.5, 100000);
  const personalDeduct = 60000;
  const ssoMonthly = Math.min(monthly * 0.05, 750);
  const ssoAnnual = ssoMonthly * 12;
  const pvdMonthly = monthly * (pvdPct / 100);
  const pvdAnnual = pvdMonthly * 12;

  const netTaxable = Math.max(0, annualIncome - expenseDeduct - personalDeduct - ssoAnnual - pvdAnnual - extraDeduct);
  const annualTax = calcThaiTax(netTaxable);
  const monthlyTax = annualTax / 12;
  const netMonthly = monthly - ssoMonthly - pvdMonthly - monthlyTax;

  document.getElementById("sal-result").innerHTML = `
    <div class="result-row"><span>รายได้รวมต่อปี</span><strong>${fmt(annualIncome)} บาท</strong></div>
    <div class="result-row"><span>ประกันสังคม/เดือน</span><strong>${fmt(ssoMonthly)} บาท</strong></div>
    <div class="result-row"><span>กองทุนสำรองฯ/เดือน</span><strong>${fmt(pvdMonthly)} บาท</strong></div>
    <div class="result-row"><span>ภาษีโดยประมาณ/ปี</span><strong>${fmt(annualTax)} บาท</strong></div>
    <div class="result-row"><span>💖 เงินเดือนสุทธิ/เดือน</span><strong>${fmt(netMonthly)} บาท</strong></div>
  `;

  return `💸 เงินเดือนสุทธิ ~${fmt(netMonthly)} บาท/เดือน | ภาษี ~${fmt(annualTax)} บาท/ปี`;
}

function updateBudget() {
  const income = +document.getElementById("bud-income").value || 0;
  const needs = +document.getElementById("bud-needs").value || 0;
  const wants = +document.getElementById("bud-wants").value || 0;
  const save = +document.getElementById("bud-save").value || 0;
  const sum = needs + wants + save;

  const warn = sum !== 100 ? `<div class="note" style="color:#e11d48;">⚠️ ตอนนี้รวมกันได้ ${sum}% น้า (ลองปรับให้ครบ 100% พอดี)</div>` : "";
  document.getElementById("bud-result").innerHTML = `
    <div class="result-row"><span>🏠 ของจำเป็น (${needs}%)</span><strong>${fmt((income * needs) / 100)} บาท</strong></div>
    <div class="result-row"><span>🧋 ตามใจตัวเอง (${wants}%)</span><strong>${fmt((income * wants) / 100)} บาท</strong></div>
    <div class="result-row"><span>🐷 ออม/ลงทุน (${save}%)</span><strong>${fmt((income * save) / 100)} บาท</strong></div>
    ${warn}
  `;

  return `🧁 แบ่งงบ ${needs}/${wants}/${save}: จำเป็น ${fmt((income * needs) / 100)} | ตามใจ ${fmt((income * wants) / 100)} | ออม ${fmt((income * save) / 100)} บาท`;
}

function updateDaily() {
  const money = +document.getElementById("day-money").value || 0;
  const days = Math.max(1, +document.getElementById("day-left").value || 1);
  const perDay = money / days;
  const perWeek = perDay * 7;

  document.getElementById("day-result").innerHTML = `
    <div class="result-row"><span>☀️ ใช้ได้เฉลี่ยต่อวัน</span><strong>${fmt(perDay)} บาท/วัน</strong></div>
    <div class="result-row"><span>📅 ใช้ได้เฉลี่ยต่อสัปดาห์</span><strong>${fmt(perWeek)} บาท/สัปดาห์</strong></div>
  `;

  return `☀️ เงินใช้ต่อวัน: ~${fmt(perDay)} บาท/วัน (เหลือ ${days} วัน)`;
}

function updateGoal() {
  const target = Math.max(1, +document.getElementById("goal-target").value || 1);
  const current = +document.getElementById("goal-current").value || 0;
  const monthly = Math.max(1, +document.getElementById("goal-monthly").value || 1);
  const remain = Math.max(0, target - current);
  const months = Math.ceil(remain / monthly);
  const years = (months / 12).toFixed(1);
  const pct = Math.min(100, Math.round((current / target) * 100));

  document.getElementById("goal-result").innerHTML = `
    <div class="result-row"><span>✨ ยังขาดอีก</span><strong>${fmt(remain)} บาท</strong></div>
    <div class="result-row"><span>⏳ ใช้เวลาประมาณ</span><strong>${months} เดือน (~${years} ปี)</strong></div>
    <div class="progress-wrap">
      <div class="progress-label">
        <span>ความคืบหน้าตอนนี้</span>
        <strong>${pct}%</strong>
      </div>
      <div class="progress-bar">
        <div class="progress-fill" style="width: ${pct}%"></div>
      </div>
    </div>
  `;

  return `🎯 เป้าเก็บเงิน ${fmt(target)} บาท (${pct}%): ขาดอีก ${fmt(remain)} บาท (~${months} เดือน)`;
}

function refreshAll() {
  return [updateSalary(), updateBudget(), updateDaily(), updateGoal()].join("\n");
}

document.querySelectorAll("input").forEach((input) => {
  input.addEventListener("input", refreshAll);
});

document.getElementById("copy-btn").addEventListener("click", async () => {
  const text = `🎀 สรุป Money Hub\n${refreshAll()}`;
  try {
    await navigator.clipboard.writeText(text);
    const status = document.getElementById("copy-status");
    status.textContent = "ก๊อปปี้แล้วน้า ✨";
    setTimeout(() => (status.textContent = ""), 2200);
  } catch {
    alert(text);
  }
});

refreshAll();
