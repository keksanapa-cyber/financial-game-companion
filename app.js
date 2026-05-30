const STORAGE_KEY = "financial-game-companion:v1";

function createId() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }

  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function getDefaultState() {
  return {
    player: {
      name: "",
      profession: "",
      paycheck: 0,
      savings: 0,
      targetPassiveIncome: 5000,
      dream: "",
    },
    incomes: [{ id: createId(), name: "Salary", amount: 0 }],
    expenses: [
      { id: createId(), name: "Taxes", amount: 0 },
      { id: createId(), name: "Housing", amount: 0 },
    ],
    assets: [],
    liabilities: [],
    turns: [],
  };
}

const state = loadState();

const fields = {
  playerName: document.querySelector("#playerName"),
  profession: document.querySelector("#profession"),
  paycheck: document.querySelector("#paycheck"),
  savings: document.querySelector("#savings"),
  targetPassiveIncome: document.querySelector("#targetPassiveIncome"),
  dream: document.querySelector("#dream"),
};

const lists = {
  incomes: document.querySelector("#incomeList"),
  expenses: document.querySelector("#expenseList"),
  assets: document.querySelector("#assetList"),
  liabilities: document.querySelector("#liabilityList"),
  turns: document.querySelector("#turnLog"),
};

const moneyFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

function loadState() {
  const defaults = getDefaultState();

  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!stored) return clone(defaults);

    return {
      ...defaults,
      ...stored,
      player: { ...defaults.player, ...stored.player },
      incomes: Array.isArray(stored.incomes) ? stored.incomes : defaults.incomes,
      expenses: Array.isArray(stored.expenses) ? stored.expenses : defaults.expenses,
      assets: Array.isArray(stored.assets) ? stored.assets : defaults.assets,
      liabilities: Array.isArray(stored.liabilities) ? stored.liabilities : defaults.liabilities,
      turns: Array.isArray(stored.turns) ? stored.turns : defaults.turns,
    };
  } catch {
    return clone(defaults);
  }
}

function saveState() {
  const saveStatus = document.querySelector("#saveStatus");
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    saveStatus.textContent = "Saved";
  } catch {
    saveStatus.textContent = "Not saved";
  }

  window.clearTimeout(saveState.timer);
  saveState.timer = window.setTimeout(() => {
    saveStatus.textContent = "Autosave on";
  }, 1200);
}

function money(value) {
  return moneyFormat.format(Number(value) || 0);
}

function sum(items, key) {
  return items.reduce((total, item) => total + (Number(item[key]) || 0), 0);
}

function hydrateForm() {
  fields.playerName.value = state.player.name;
  fields.profession.value = state.player.profession;
  fields.paycheck.value = state.player.paycheck || "";
  fields.savings.value = state.player.savings || "";
  fields.targetPassiveIncome.value = state.player.targetPassiveIncome || "";
  fields.dream.value = state.player.dream;
}

function renderMoneyRows(collection, container, detailBuilder) {
  container.innerHTML = "";

  if (collection.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "Пока пусто";
    container.append(empty);
    return;
  }

  const template = document.querySelector("#moneyRowTemplate");

  collection.forEach((item) => {
    const row = template.content.firstElementChild.cloneNode(true);
    row.querySelector("[data-name]").textContent = item.name;
    row.querySelector("[data-detail]").textContent = detailBuilder(item);
    row.querySelector("button").addEventListener("click", () => {
      const index = collection.findIndex((candidate) => candidate.id === item.id);
      collection.splice(index, 1);
      saveState();
      render();
    });
    container.append(row);
  });
}

function renderLog() {
  lists.turns.innerHTML = "";

  if (state.turns.length === 0) {
    const item = document.createElement("li");
    item.className = "empty-state";
    item.textContent = "Журнал пуст";
    lists.turns.append(item);
    return;
  }

  state.turns
    .slice()
    .reverse()
    .forEach((turn) => {
      const item = document.createElement("li");
      const time = new Date(turn.createdAt).toLocaleTimeString("ru-RU", {
        hour: "2-digit",
        minute: "2-digit",
      });
      item.innerHTML = `<strong>${turn.type}</strong><span>${time}</span><p></p>`;
      item.querySelector("p").textContent = turn.text;
      lists.turns.append(item);
    });
}

function renderSummary() {
  const salaryIncome = Number(state.player.paycheck) || 0;
  const otherIncome = sum(state.incomes, "amount");
  const assetIncome = sum(state.assets, "income");
  const expenseTotal = sum(state.expenses, "amount") + sum(state.liabilities, "payment");
  const passiveIncome = otherIncome + assetIncome;
  const cashflow = salaryIncome + passiveIncome - expenseTotal;
  const target = Number(state.player.targetPassiveIncome) || 0;
  const progress = target > 0 ? Math.min(100, Math.round((passiveIncome / target) * 100)) : 0;

  document.querySelector("#cashflowValue").textContent = money(cashflow);
  document.querySelector("#passiveIncomeValue").textContent = money(passiveIncome);
  document.querySelector("#totalExpensesValue").textContent = money(expenseTotal);
  document.querySelector("#goalValue").textContent = `${progress}%`;
  document.querySelector("#assetTotal").textContent = money(sum(state.assets, "value"));
  document.querySelector("#liabilityTotal").textContent = money(sum(state.liabilities, "balance"));
}

function render() {
  renderMoneyRows(state.incomes, lists.incomes, (item) => `${money(item.amount)} / month`);
  renderMoneyRows(state.expenses, lists.expenses, (item) => `${money(item.amount)} / month`);
  renderMoneyRows(
    state.assets,
    lists.assets,
    (item) => `${money(item.value)} value · ${money(item.income)} income`,
  );
  renderMoneyRows(
    state.liabilities,
    lists.liabilities,
    (item) => `${money(item.balance)} balance · ${money(item.payment)} payment`,
  );
  renderLog();
  renderSummary();
}

function bindPlayerForm() {
  Object.entries(fields).forEach(([key, input]) => {
    input.addEventListener("input", () => {
      const playerKey = key === "playerName" ? "name" : key;
      state.player[playerKey] = input.type === "number" ? Number(input.value) || 0 : input.value;
      saveState();
      renderSummary();
    });
  });
}

function bindMoneyForm(formId, collection, mapValues) {
  document.querySelector(formId).addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    collection.push({ id: createId(), ...mapValues(data) });
    event.currentTarget.reset();
    saveState();
    render();
  });
}

function bindControls() {
  document.querySelector("#resetButton").addEventListener("click", () => {
    const confirmed = window.confirm("Очистить текущую карточку игрока?");
    if (!confirmed) return;
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      document.querySelector("#saveStatus").textContent = "Storage blocked";
    }
    Object.assign(state, getDefaultState());
    hydrateForm();
    render();
  });

  document.querySelector("#clearLogButton").addEventListener("click", () => {
    state.turns = [];
    saveState();
    renderLog();
  });

  document.querySelector("#exportButton").addEventListener("click", async () => {
    const payload = JSON.stringify(state, null, 2);
    if (navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(payload);
        document.querySelector("#saveStatus").textContent = "Copied JSON";
        return;
      } catch {
        document.querySelector("#saveStatus").textContent = "Clipboard blocked";
      }
    }

    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "financial-game-sheet.json";
    link.click();
    URL.revokeObjectURL(url);
    document.querySelector("#saveStatus").textContent = "Downloaded JSON";
  });

  document.querySelector("#turnForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    state.turns.push({
      id: createId(),
      type: data.get("type"),
      text: data.get("text"),
      createdAt: new Date().toISOString(),
    });
    event.currentTarget.reset();
    saveState();
    renderLog();
  });
}

bindPlayerForm();
bindMoneyForm("#incomeForm", state.incomes, (data) => ({
  name: data.get("name"),
  amount: Number(data.get("amount")) || 0,
}));
bindMoneyForm("#expenseForm", state.expenses, (data) => ({
  name: data.get("name"),
  amount: Number(data.get("amount")) || 0,
}));
bindMoneyForm("#assetForm", state.assets, (data) => ({
  name: data.get("name"),
  value: Number(data.get("value")) || 0,
  income: Number(data.get("income")) || 0,
}));
bindMoneyForm("#liabilityForm", state.liabilities, (data) => ({
  name: data.get("name"),
  balance: Number(data.get("balance")) || 0,
  payment: Number(data.get("payment")) || 0,
}));
bindControls();
hydrateForm();
render();

if ("serviceWorker" in navigator && window.location.protocol !== "file:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {
      document.querySelector("#saveStatus").textContent = "Offline cache blocked";
    });
  });
}
