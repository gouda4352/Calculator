// Core calculator state
const calculator = {
  displayValue: '0',                // what's shown in the main display
  firstOperand: null,               // left-side value
  waitingForSecondOperand: false,   // true right after an operator is chosen
  operator: null,                   // '+', '-', '×', '÷', '%'
  history: ''                       // small expression line
};

// Update both display and history text
function updateDisplay() {
  document.querySelector('.calculator-display').textContent = calculator.displayValue;
  document.querySelector('.calculator-history').textContent =
    calculator.history ? `History: ${calculator.history}` : 'History: ';
}

// Append or start fresh digit entry
function inputDigit(digit) {
  const { displayValue, waitingForSecondOperand } = calculator;

  if (waitingForSecondOperand) {
    // start the second operand fresh
    calculator.displayValue = digit;
    calculator.waitingForSecondOperand = false;
  } else {
    calculator.displayValue = displayValue === '0' ? digit : displayValue + digit;
  }
}

// Add a decimal point if not present
function inputDecimal() {
  // If we just pressed an operator, start '0.'
  if (calculator.waitingForSecondOperand) {
    calculator.displayValue = '0.';
    calculator.waitingForSecondOperand = false;
    return;
  }
  if (!calculator.displayValue.includes('.')) {
    calculator.displayValue += '.';
  }
}

// Handle + - × ÷ % tap
function handleOperator(nextOperator) {
  const inputValue = parseFloat(calculator.displayValue);

  // If operator is changed before entering second operand
  if (calculator.operator && calculator.waitingForSecondOperand) {
    calculator.operator = nextOperator;
    // keep showing inline operator in history
    calculator.history = `${calculator.firstOperand} ${nextOperator}`;
    updateDisplay();
    return;
  }

  if (calculator.firstOperand === null && !isNaN(inputValue)) {
    // Capture the first operand
    calculator.firstOperand = inputValue;
  } else if (calculator.operator) {
    // Compute chaining result: (first op) operator (current display)
    const result = calculate(calculator.firstOperand, inputValue, calculator.operator);
    calculator.displayValue = `${formatNumber(result)}`;
    calculator.firstOperand = result;
  }

  // Prepare for next operand
  calculator.waitingForSecondOperand = true;
  calculator.operator = nextOperator;
  calculator.history = `${calculator.firstOperand} ${nextOperator}`; // inline operator preview
}

// Perform the arithmetic
function calculate(firstOperand, secondOperand, operator) {
  if (operator === '+') return firstOperand + secondOperand;
  if (operator === '-') return firstOperand - secondOperand;
  if (operator === '×') return firstOperand * secondOperand;
  if (operator === '÷') {
    if (secondOperand === 0) {
      alert('Cannot divide by zero!');
      return 0;
    }
    return firstOperand / secondOperand;
  }
  if (operator === '%') return firstOperand % secondOperand;
  return secondOperand;
}

// Format numbers to avoid long floating tails
function formatNumber(n) {
  return parseFloat(Number(n).toFixed(7));
}

// AC: reset everything
function resetCalculator() {
  calculator.displayValue = '0';
  calculator.firstOperand = null;
  calculator.waitingForSecondOperand = false;
  calculator.operator = null;
  calculator.history = '';
}

// 🔙 Cancel: remove last digit of current entry
function cancelLastDigit() {
  const v = calculator.displayValue.toString();
  if (v.length > 1) {
    calculator.displayValue = v.slice(0, -1);
  } else {
    calculator.displayValue = '0';
  }
}

// x²: square current entry intelligently
function squareCurrent() {
  const current = parseFloat(calculator.displayValue);
  if (isNaN(current)) return;

  const squared = current * current;

  // Case A: Operator just selected, no second operand typed yet
  if (calculator.operator && calculator.waitingForSecondOperand) {
    const originalFirst = calculator.firstOperand;
    calculator.firstOperand = squared;               // replace first operand with its square
    calculator.displayValue = `${formatNumber(squared)}`;
    calculator.history = `${originalFirst}² ${calculator.operator}`; // show a² operator
    // still waitingForSecondOperand = true
    return;
  }

  // Case B: We are typing second operand (or standalone)
  calculator.displayValue = `${formatNumber(squared)}`;

  // If in the middle of an expression, preview it nicely
  if (calculator.firstOperand !== null && calculator.operator !== null && !calculator.waitingForSecondOperand) {
    // firstOperand operator (entry²)
    calculator.history = `${calculator.firstOperand} ${calculator.operator} (${current}²)`;
  } else {
    // Standalone square (no operator)
    calculator.history = `${current}² =`;
    // Prepare for new calc chain using the squared result
    calculator.firstOperand = squared;
    calculator.operator = null;
    calculator.waitingForSecondOperand = false;
  }
}

/* ---------- Event bindings (buttons) ---------- */
const buttons = document.querySelector('.calculator-buttons');
buttons.addEventListener('click', (event) => {
  const { target } = event;
  if (!target.matches('button')) return;

  const action = target.dataset.action;
  const buttonText = target.textContent;

  // Number buttons
  if (target.classList.contains('btn-number')) {
    inputDigit(buttonText);
    updateDisplay();
    return;
  }

  // Decimal
  if (action === 'decimal') {
    inputDecimal();
    updateDisplay();
    return;
  }

  // AC
  if (action === 'clear') {
    resetCalculator();
    updateDisplay();
    return;
  }

  // 🔙 Cancel
  if (action === 'cancel') {
    cancelLastDigit();
    updateDisplay();
    return;
  }

  // x²
  if (action === 'square') {
    squareCurrent();
    updateDisplay();
    return;
  }

  // =
  if (action === 'calculate') {
    if (calculator.firstOperand === null || calculator.operator === null) return;
    const secondOperand = parseFloat(calculator.displayValue);
    const result = calculate(calculator.firstOperand, secondOperand, calculator.operator);
    calculator.history = `${calculator.firstOperand} ${calculator.operator} ${secondOperand} =`;
    calculator.displayValue = `${formatNumber(result)}`;
    calculator.firstOperand = null;
    calculator.operator = null;
    calculator.waitingForSecondOperand = false;
    updateDisplay();
    return;
  }

  // + - × ÷ %
  if (['add', 'subtract', 'multiply', 'divide', 'modulo'].includes(action)) {
    handleOperator(buttonText);
    updateDisplay();
    return;
  }
});

/* ---------- Theme Toggle + Persistence ---------- */
const themeBtn = document.getElementById('theme-btn');
function setTheme(dark) {
  if (dark) {
    document.body.classList.add('dark');
    themeBtn.textContent = '☀️';
    localStorage.setItem('theme', 'dark');
  } else {
    document.body.classList.remove('dark');
    themeBtn.textContent = '🌙';
    localStorage.setItem('theme', 'light');
  }
}
themeBtn.addEventListener('click', () => {
  setTheme(!document.body.classList.contains('dark'));
});
// Load saved theme (default light)
setTheme(localStorage.getItem('theme') === 'dark');

/* ---------- Initial paint ---------- */
updateDisplay();
