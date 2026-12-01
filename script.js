const amountInput = document.getElementById("amount");
const fromCurrency = document.getElementById("from-currency");
const toCurrency = document.getElementById("to-currency");
const resultValue = document.getElementById("result-value");
const resultCurrency = document.getElementById("result-currency");
const rateText = document.getElementById("rate-text");
const updateTime = document.getElementById("update-time");
const swapBtn = document.getElementById("swap-btn");
const savedPairBtn = document.getElementById("save-pair-btn");
const savedPairText = document.getElementById("saved-pair-text");
const copyBtn = document.getElementById("copy-btn");
const copyIcon = document.getElementById("copy-icon");
const checkIcon = document.getElementById("check-icon");
const themeToggle = document.getElementById("theme-toggle");
const themeIconLight = document.getElementById("theme-icon-light");
const themeIconDark = document.getElementById("theme-icon-dark");

let rates = {};
let currentTheme = localStorage.getItem("theme") || "light";

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  if (theme === "dark") {
    themeIconLight.style.display = "none";
    themeIconDark.style.display = "block";
  } else {
    themeIconLight.style.display = "block";
    themeIconDark.style.display = "none";
  }
}

applyTheme(currentTheme);

themeToggle.addEventListener("click", () => {
  currentTheme = currentTheme === "light" ? "dark" : "light";
  localStorage.setItem("theme", currentTheme);
  applyTheme(currentTheme);
});

async function fetchRates(baseCurrency) {
  updateTime.textContent = "Updating...";
  try {
    const response = await fetch(
      `https://open.er-api.com/v6/latest/${baseCurrency}`
    );
    const data = await response.json();
    rates = data.rates;
    calculate();
    updateTime.textContent = "Updated just now";
  } catch (error) {
    updateTime.textContent = "Error loading data";
  }
}

function calculate() {
  const amount =
    parseFloat(amountInput.value.replace(/\s/g, "").replace(",", ".")) || 0;
  const from = fromCurrency.value;
  const to = toCurrency.value;

  savedPairText.textContent = `${from} / ${to}`;
  checkSavedPairStatus(from, to);

  if (!rates[to] && from !== to) {
    fetchRates(from);
    return;
  }

  let rate = 1;
  if (from !== to) {
    rate = rates[to];
  }

  const converted = (amount * rate).toFixed(2);

  const formattedResult = Number(converted).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  resultValue.textContent = formattedResult;
  resultCurrency.textContent = to;
  rateText.textContent = `1 ${from} = ${rate.toFixed(4)} ${to}`;
}

window.setAmount = function (value) {
  amountInput.value = value.toLocaleString("ru-RU");
  calculate();
};

amountInput.addEventListener("input", calculate);

fromCurrency.addEventListener("change", () => fetchRates(fromCurrency.value));
toCurrency.addEventListener("change", calculate);

swapBtn.addEventListener("click", () => {
  const temp = fromCurrency.value;
  fromCurrency.value = toCurrency.value;
  toCurrency.value = temp;
  fetchRates(fromCurrency.value);
});

copyBtn.addEventListener("click", () => {
  const textToCopy = `${resultValue.textContent} ${resultCurrency.textContent}`;
  navigator.clipboard.writeText(textToCopy).then(() => {
    copyIcon.style.display = "none";
    checkIcon.style.display = "block";
    setTimeout(() => {
      copyIcon.style.display = "block";
      checkIcon.style.display = "none";
    }, 2000);
  });
});

function checkSavedPairStatus(from, to) {
  const savedPair = localStorage.getItem("savedCurrencyPair");
  if (savedPair === `${from}-${to}`) {
    savedPairBtn.classList.add("active");
  } else {
    savedPairBtn.classList.remove("active");
  }
}

savedPairBtn.addEventListener("click", () => {
  const from = fromCurrency.value;
  const to = toCurrency.value;
  const pairString = `${from}-${to}`;
  const currentSaved = localStorage.getItem("savedCurrencyPair");

  if (currentSaved === pairString) {
    localStorage.removeItem("savedCurrencyPair");
    savedPairBtn.classList.remove("active");
  } else {
    localStorage.setItem("savedCurrencyPair", pairString);
    savedPairBtn.classList.add("active");
  }
});

fetchRates(fromCurrency.value);

setInterval(() => {
  fetchRates(fromCurrency.value);
}, 60000);
