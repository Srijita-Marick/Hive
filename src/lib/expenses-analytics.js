export function sumByCategory(expenses) {
  // expects expenses items like { category, amount }
  const map = new Map();

  for (const e of expenses) {
    const key = e.category || "Other";
    const amt = Number(e.amount || 0);
    map.set(key, (map.get(key) || 0) + amt);
  }

  return Array.from(map.entries())
    .map(([name, total]) => ({ name, total: Number(total.toFixed(2)) }))
    .sort((a, b) => b.total - a.total);
}

export function sumByMonth(expenses) {
  // expects expenses items like { created_at, amount }
  const map = new Map();

  for (const e of expenses) {
    const dt = new Date(e.created_at);
    const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}`;
    const amt = Number(e.amount || 0);
    map.set(key, (map.get(key) || 0) + amt);
  }

  return Array.from(map.entries())
    .map(([name, total]) => ({ name, total: Number(total.toFixed(2)) }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function topExpensesByTitle(expenses, limit = 5) {
  const map = new Map();

  for (const e of expenses) {
    const key = e.title || e.name || e.description || "Untitled";
    const amt = Number(e.amount || 0);
    map.set(key, (map.get(key) || 0) + amt);
  }

  return Array.from(map.entries())
    .map(([name, total]) => ({ name, total: Number(total.toFixed(2)) }))
    .sort((a, b) => b.total - a.total)
    .slice(0, limit);
}