// DOM Elements
const display = document.getElementById("display");
const historyDisplay = document.getElementById("history");
const keypad = document.querySelector(".keypad");

// Calculator State
let expression = "0";
let historyText = "";
let isCalculated = false;

// Helpers to identify tokens
const OPERATORS = ["+", "-", "×", "÷"];

function updateDisplay() {
    display.value = expression;
    if (historyDisplay) {
        historyDisplay.textContent = historyText;
    }
}

// Get the current number segment being typed (after the last operator)
function getCurrentNumberSegment() {
    const parts = expression.split(/[\+\-×÷]/);
    return parts[parts.length - 1] || "";
}

// Check if expression ends with an operator (ignoring spaces)
function endsWithOperator() {
    const trimmed = expression.trim();
    return OPERATORS.some(op => trimmed.endsWith(op));
}

// Append a digit (0-9)
function appendNumber(num) {
    if (expression === "ERROR" || expression === "Erreur" || isCalculated) {
        expression = num;
        isCalculated = false;
        historyText = "";
    } else if (expression === "0") {
        expression = num;
    } else {
        expression += num;
    }
    updateDisplay();
}

// Append decimal point
function appendDecimal() {
    if (expression === "ERROR" || expression === "Erreur" || isCalculated) {
        expression = "0.";
        isCalculated = false;
        historyText = "";
        updateDisplay();
        return;
    }

    const currentSegment = getCurrentNumberSegment();
    if (!currentSegment.includes(".")) {
        if (endsWithOperator() || expression === "") {
            expression += "0.";
        } else {
            expression += ".";
        }
        updateDisplay();
    }
}

// Append an operator (+, -, ×, ÷)
function appendOperator(op) {
    if (expression === "ERROR" || expression === "Erreur") {
        expression = "0";
    }

    isCalculated = false;

    if (endsWithOperator()) {
        // Replace the trailing operator with the new one
        expression = expression.trim().slice(0, -1).trim() + " " + op + " ";
    } else {
        expression = expression.trim() + " " + op + " ";
    }

    updateDisplay();
}

// Handle percentage calculation (%)
function handlePercent() {
    if (expression === "ERROR" || expression === "Erreur") return;

    try {
        // Find the last number token in the expression
        const match = expression.match(/(\d+(\.\d+)?)$/);
        if (match) {
            const num = parseFloat(match[0]);
            const percentVal = num / 100;
            expression = expression.slice(0, match.index) + percentVal;
            updateDisplay();
        }
    } catch {
        expression = "ERROR";
        updateDisplay();
    }
}

// Delete last character (DEL)
function deleteLast() {
    if (expression === "ERROR" || expression === "Erreur" || isCalculated) {
        clearAll();
        return;
    }

    let trimmed = expression.trim();
    if (trimmed.length <= 1) {
        expression = "0";
    } else {
        // Remove trailing operator spaces if present
        if (OPERATORS.some(op => trimmed.endsWith(op))) {
            expression = trimmed.slice(0, -1).trim();
        } else {
            expression = expression.slice(0, -1);
        }
        if (expression === "") expression = "0";
    }
    updateDisplay();
}

// Clear all (AC)
function clearAll() {
    expression = "0";
    historyText = "";
    isCalculated = false;
    updateDisplay();
}

// Safe evaluation of mathematical expression
function calculate() {
    if (expression === "ERROR" || expression === "Erreur") return;

    // Remove any trailing operator
    let cleanExpr = expression.trim();
    while (OPERATORS.some(op => cleanExpr.endsWith(op))) {
        cleanExpr = cleanExpr.slice(0, -1).trim();
    }

    if (!cleanExpr) {
        expression = "0";
        updateDisplay();
        return;
    }

    // Convert display operators to JS operators
    const mathExpr = cleanExpr.replace(/×/g, "*").replace(/÷/g, "/");

    // Whitelist check for allowed math characters: digits, ., +, -, *, /, (, )
    if (!/^[0-9+\-*/.() ]+$/.test(mathExpr)) {
        expression = "ERROR";
        updateDisplay();
        return;
    }

    try {
        // Safe math evaluation
        const result = Function('"use strict"; return (' + mathExpr + ')')();

        if (!isFinite(result)) {
            historyText = cleanExpr + " =";
            expression = "Erreur (div / 0)";
            isCalculated = true;
            updateDisplay();
            return;
        }

        // Fix floating-point precision issues (e.g., 0.1 + 0.2 = 0.3)
        const roundedResult = Math.round((result + Number.EPSILON) * 1e10) / 1e10;
        
        historyText = cleanExpr + " =";
        expression = roundedResult.toString();
        isCalculated = true;
        updateDisplay();
    } catch {
        expression = "ERROR";
        isCalculated = true;
        updateDisplay();
    }
}

// Keypad click handler using Event Delegation
if (keypad) {
    keypad.addEventListener("click", (e) => {
        const button = e.target.closest("button");
        if (!button) return;

        const action = button.dataset.action;
        const value = button.dataset.value;

        switch (action) {
            case "number":
                appendNumber(value);
                break;
            case "decimal":
                appendDecimal();
                break;
            case "operator":
                appendOperator(value);
                break;
            case "percent":
                handlePercent();
                break;
            case "delete":
                deleteLast();
                break;
            case "clear":
                clearAll();
                break;
            case "calculate":
                calculate();
                break;
        }
    });
}

// Keyboard Support
window.addEventListener("keydown", (e) => {
    // Digits 0-9
    if (/^[0-9]$/.test(e.key)) {
        highlightButton(`[data-action="number"][data-value="${e.key}"]`);
        appendNumber(e.key);
    }
    // Operators
    else if (e.key === "+") {
        highlightButton('[data-action="operator"][data-value="+"]');
        appendOperator("+");
    } else if (e.key === "-") {
        highlightButton('[data-action="operator"][data-value="-"]');
        appendOperator("-");
    } else if (e.key === "*" || e.key === "x" || e.key === "X") {
        highlightButton('[data-action="operator"][data-value="×"]');
        appendOperator("×");
    } else if (e.key === "/") {
        e.preventDefault();
        highlightButton('[data-action="operator"][data-value="÷"]');
        appendOperator("÷");
    } else if (e.key === "%") {
        highlightButton('[data-action="percent"]');
        handlePercent();
    }
    // Decimal point
    else if (e.key === "." || e.key === ",") {
        highlightButton('[data-action="decimal"]');
        appendDecimal();
    }
    // Calculate (= or Enter)
    else if (e.key === "Enter" || e.key === "=") {
        e.preventDefault();
        highlightButton('[data-action="calculate"]');
        calculate();
    }
    // Backspace / DEL
    else if (e.key === "Backspace") {
        highlightButton('[data-action="delete"]');
        deleteLast();
    }
    // Clear / Escape
    else if (e.key === "Escape" || e.key.toLowerCase() === "c") {
        highlightButton('[data-action="clear"]');
        clearAll();
    }
});

// Visual press effect on keyboard input
function highlightButton(selector) {
    const btn = document.querySelector(selector);
    if (btn) {
        btn.classList.add("active-key");
        setTimeout(() => btn.classList.remove("active-key"), 120);
    }
}

// Backward Compatibility for inline HTML calls (if any)
window.Appendtodisplay = function (val) {
    if (val === "x" || val === "*") appendOperator("×");
    else if (val === "/") appendOperator("÷");
    else if (OPERATORS.includes(val)) appendOperator(val);
    else if (val === ".") appendDecimal();
    else if (val === "%") handlePercent();
    else appendNumber(val);
};

window.Calculate = calculate;
window.ClearDisplay = clearAll;

// Initial render
updateDisplay();
