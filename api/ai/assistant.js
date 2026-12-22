function computeDbIntelligence(snapshot) {
  const orders = Array.isArray(snapshot?.orders) ? snapshot.orders : [];
  const products = Array.isArray(snapshot?.products) ? snapshot.products : [];
  const customers = Array.isArray(snapshot?.customers) ? snapshot.customers : [];
  const expenses = Array.isArray(snapshot?.expenses) ? snapshot.expenses : [];
  const costs = snapshot?.productCosts || {};

  const now = Date.now();
  const DAY = 24 * 60 * 60 * 1000;
  const startToday = new Date();
  startToday.setHours(0, 0, 0, 0);
  const startMonth = new Date();
  startMonth.setDate(1);
  startMonth.setHours(0, 0, 0, 0);

  const isActive = (o) => o && !["Cancelled", "Refunded"].includes(o.status) && o.paymentStatus !== "Refunded";
  const activeOrders = orders.filter(isActive);

  let todayRev = 0;
  let weekRev = 0;
  let monthRev = 0;
  let totalRev = 0;
  let totalCogs = 0;
  const productPerf = {};
  const customerSpend = {};

  activeOrders.forEach((o) => {
    const tot = Number(o.total || 0);
    const ts = o.createdAt ? new Date(o.createdAt).getTime() : 0;
    totalRev += tot;
    if (ts >= startToday.getTime()) todayRev += tot;
    if (ts >= now - 7 * DAY) weekRev += tot;
    if (ts >= startMonth.getTime()) monthRev += tot;

    const cKey = o.customerName || o.name || o.mobile || "Customer";
    if (!customerSpend[cKey]) customerSpend[cKey] = { name: cKey, orders: 0, spent: 0 };
    customerSpend[cKey].orders += 1;
    customerSpend[cKey].spent += tot;

    (o.items || []).forEach((it) => {
      const id = it.id || it.name;
      const qty = Math.max(1, Number(it.qty || 1));
      const lineRev = Number(it.price || 0) * qty;
      const unitCost = Number((costs[it.id] && costs[it.id].costPrice) || Math.round(Number(it.price || 0) * 0.42));
      const lineCogs = unitCost * qty;
      totalCogs += lineCogs;
      if (!productPerf[id]) productPerf[id] = { id, name: it.name, qty: 0, revenue: 0, profit: 0 };
      productPerf[id].qty += qty;
      productPerf[id].revenue += lineRev;
      productPerf[id].profit += Math.max(0, lineRev - lineCogs);
    });
  });

  const totalExpenses = expenses.reduce((s, e) => s + Number(e.amount || 0), 0);
  const grossProfit = Math.max(0, totalRev - totalCogs);
  const netProfit = grossProfit - totalExpenses;
  const lowStock = products.filter((p) => p.stock === "Out of Stock" || Number(p.stockQty) <= 10);
  const topProduct = Object.values(productPerf).sort((a, b) => b.profit - a.profit)[0] || null;
  const topCustomers = Object.values(customerSpend).sort((a, b) => b.spent - a.spent).slice(0, 5);

  return {
    todayRev,
    weekRev,
    monthRev,
    totalRev,
    totalCogs,
    totalExpenses,
    grossProfit,
    netProfit,
    activeOrderCount: activeOrders.length,
    totalOrderCount: orders.length,
    registeredCustomers: customers.length,
    lowStock,
    topProduct,
    topCustomers,
    productPerf: Object.values(productPerf).sort((a, b) => b.revenue - a.revenue),
  };
}

function answerDeterministically(question, metrics) {
  const q = String(question || "").toLowerCase();
  if (q.includes("month") && q.includes("revenue")) {
    return `This month's confirmed active revenue is ₹${metrics.monthRev} across active non-cancelled orders. All-time active revenue is ₹${metrics.totalRev} (${metrics.activeOrderCount} active orders).`;
  }
  if (q.includes("week") && q.includes("profit")) {
    const ratio = metrics.totalRev > 0 ? metrics.netProfit / metrics.totalRev : 0.45;
    const estWeekProfit = Math.round(metrics.weekRev * ratio);
    return `This week's revenue is ₹${metrics.weekRev}. Based on your recorded product costs & expenses, weekly estimated net profit is ₹${estWeekProfit} (overall Net Profit: ₹${metrics.netProfit}, Gross Profit: ₹${metrics.grossProfit}).`;
  }
  if (q.includes("highest profit") || q.includes("top product") || q.includes("best product")) {
    if (!metrics.topProduct) {
      return "No completed active orders are recorded yet to rank product profitability. Place or record an order to calculate live product margins.";
    }
    return `Highest-profit product in your database is "${metrics.topProduct.name}" generating ₹${metrics.topProduct.profit} gross margin from ₹${metrics.topProduct.revenue} sales (${metrics.topProduct.qty} units sold).`;
  }
  if (q.includes("restock") || q.includes("low stock") || q.includes("inventory")) {
    if (!metrics.lowStock.length) {
      return "All catalog products are currently above the 10-unit low stock threshold.";
    }
    return `${metrics.lowStock.length} product(s) need restocking soon: ${metrics.lowStock.map((p) => `${p.title} (${p.stockQty} left)`).join(", ")}.`;
  }
  if (q.includes("top customer") || q.includes("vip") || q.includes("who")) {
    if (!metrics.topCustomers.length) {
      return `You currently have ${metrics.registeredCustomers} registered customer account(s), with no active order spend totals recorded yet.`;
    }
    return `Top customers by verified spend: ${metrics.topCustomers.map((c, idx) => `${idx + 1}. ${c.name} (₹${c.spent} across ${c.orders} order${c.orders > 1 ? "s" : ""})`).join("; ")}.`;
  }
  return `Database Summary — Active Revenue: ₹${metrics.totalRev} (Today: ₹${metrics.todayRev}, 7d: ₹${metrics.weekRev}, Month: ₹${metrics.monthRev}) | Gross Profit: ₹${metrics.grossProfit} | Net Profit: ₹${metrics.netProfit} | Expenses: ₹${metrics.totalExpenses} | Low Stock Alerts: ${metrics.lowStock.length} item(s).`;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ ok: false, error: "Method not allowed" });
    return;
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      res.status(400).json({ ok: false, error: "Invalid JSON payload" });
      return;
    }
  }

  const question = String(body?.question || "").trim();
  const mode = String(body?.mode || "assistant").trim();
  const metrics = computeDbIntelligence(body?.snapshot || {});
  const deterministicReply = answerDeterministically(question || "summary", metrics);

  const openAiKey = process.env.OPENAI_API_KEY || "";
  const geminiKey = process.env.GEMINI_API_KEY || "";

  if (openAiKey && question) {
    try {
      const llmRes = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${openAiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content:
                "You are BIGtoy Autocare AI Business Assistant. Answer concisely using ONLY these verified database figures (never invent numbers): " +
                JSON.stringify(metrics),
            },
            { role: "user", content: question },
          ],
          temperature: 0.2,
          max_tokens: 320,
        }),
      });
      const llmData = await llmRes.json();
      const text = llmData?.choices?.[0]?.message?.content;
      if (llmRes.ok && text) {
        res.status(200).json({
          ok: true,
          provider: "openai",
          mode,
          answer: text,
          metrics,
        });
        return;
      }
    } catch {}
  }

  if (geminiKey && question) {
    try {
      const gmRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text:
                      "You are BIGtoy Autocare AI Business Assistant. Answer concisely using ONLY these verified database figures (never invent data): " +
                      JSON.stringify(metrics) +
                      "\n\nQuestion: " +
                      question,
                  },
                ],
              },
            ],
          }),
        }
      );
      const gmData = await gmRes.json();
      const text = gmData?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (gmRes.ok && text) {
        res.status(200).json({
          ok: true,
          provider: "gemini",
          mode,
          answer: text,
          metrics,
        });
        return;
      }
    } catch {}
  }

  res.status(200).json({
    ok: true,
    provider: "database-engine",
    externalAiConfigured: Boolean(openAiKey || geminiKey),
    mode,
    answer: deterministicReply,
    metrics,
  });
}
