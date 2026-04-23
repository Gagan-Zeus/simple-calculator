import React, { useState, useEffect, useCallback } from "react";

/**
 * Calculator component implementing a simple calculator UI and evaluation logic.
 * Supports +, -, *, /, decimals, Clear (C) and Equals (=).
 *
 * Notes:
 * - Expression evaluation uses a tokenizer + shunting-yard algorithm to avoid eval().
 * - Division by zero and malformed inputs are handled gracefully with user-facing errors.
 */
export default function Calculator() {
  const [input, setInput] = useState(""); // expression shown / edited
  const [result, setResult] = useState(null); // last computed result (number or null)
  const [error, setError] = useState(null); // error message string

  // Utility: determine if a character is an operator
  const isOperator = (ch) => ["+", "-", "*", "/"].includes(ch);

  // Format number for display: trim unnecessary decimals
  const formatNumber = (num) => {
    if (Number.isFinite(num)) {
      if (Math.abs(Math.round(num) - num) < 1e-12) return String(Math.round(num));
      // limit to 10 decimal places, trim trailing zeros
      return parseFloat(num.toFixed(10)).toString();
    }
    return String(num);
  };

  // Tokenize input into numbers, operators, parentheses
  const tokenize = (expr) => {
    const tokens = [];
    let i = 0;
    const n = expr.length;

    while (i < n) {
      const ch = expr[i];

      if (ch === " ") {
        i++;
        continue;
      }

      // number (including decimal)
      if (/\d|\./.test(ch)) {
        let j = i;
        let dotCount = 0;
        while (j < n && (/\d|\./.test(expr[j]))) {
          if (expr[j] === ".") dotCount++;
          if (dotCount > 1) {
            throw new Error("Malformed number (multiple decimals)");
          }
          j++;
        }
        const numberToken = expr.slice(i, j);
        if (numberToken === ".") throw new Error("Malformed number '.'");
        tokens.push(numberToken);
        i = j;
        continue;
      }

      // operator or parentheses
      if (isOperator(ch) || ch === "(" || ch === ")") {
        // handle unary minus: if '-' and it's at start or after '(' or another operator,
        // then treat as part of a number token (unary minus)
        if (
          ch === "-" &&
          (tokens.length === 0 ||
            tokens[tokens.length - 1] === "(" ||
            isOperator(tokens[tokens.length - 1]))
        ) {
          // read following number (which must exist)
          let j = i + 1;
          if (j >= n) throw new Error("Trailing unary minus");
          // allow number with decimal
          let hasDigits = false;
          let dotCount = 0;
          if (expr[j] === ".") dotCount++;
          while (j < n && (/\d|\./.test(expr[j]))) {
            if (expr[j] === ".") dotCount++;
            if (dotCount > 1) throw new Error("Malformed number (multiple decimals)");
            hasDigits = hasDigits || /\d/.test(expr[j]);
            j++;
          }
          if (!hasDigits) throw new Error("Unary minus not followed by number");
          const numberToken = expr.slice(i, j); // includes leading '-'
          tokens.push(numberToken);
          i = j;
          continue;
        }

        tokens.push(ch);
        i++;
        continue;
      }

      // any other char is invalid
      throw new Error(`Invalid character '${ch}'`);
    }

    return tokens;
  };

  // Convert tokens to RPN using shunting-yard algorithm
  const toRPN = (tokens) => {
    const output = [];
    const ops = [];

    const precedence = { "+": 1, "-": 1, "*": 2, "/": 2 };
    const isLeftAssoc = (op) => ["+", "-", "*", "/"].includes(op);

    tokens.forEach((token) => {
      if (!isNaN(token)) {
        // number token (including negative numbers)
        output.push(token);
      } else if (isOperator(token)) {
        while (
          ops.length > 0 &&
          isOperator(ops[ops.length - 1]) &&
          ((isLeftAssoc(token) && precedence[token] <= precedence[ops[ops.length - 1]]) ||
            (!isLeftAssoc(token) && precedence[token] < precedence[ops[ops.length - 1]]))
        ) {
          output.push(ops.pop());
        }
        ops.push(token);
      } else if (token === "(") {
        ops.push(token);
      } else if (token === ")") {
        while (ops.length > 0 && ops[ops.length - 1] !== "(") {
          output.push(ops.pop());
        }
        if (ops.length === 0 || ops[ops.length - 1] !== "(") {
          throw new Error("Mismatched parentheses");
        }
        ops.pop(); // pop "("
      } else {
        throw new Error(`Unknown token ${token}`);
      }
    });

    while (ops.length > 0) {
      const op = ops.pop();
      if (op === "(" || op === ")") throw new Error("Mismatched parentheses");
      output.push(op);
    }

    return output;
  };

  // Evaluate RPN array
  const evalRPN = (rpn) => {
    const stack = [];
    for (const token of rpn) {
      if (!isNaN(token)) {
        stack.push(Number(token));
        continue;
      }
      // operator
      if (stack.length < 2) throw new Error("Malformed expression");
      const b = stack.pop();
      const a = stack.pop();

      let value;
      switch (token) {
        case "+":
          value = a + b;
          break;
        case "-":
          value = a - b;
          break;
        case "*":
          value = a * b;
          break;
        case "/":
          if (Math.abs(b) < 1e-15) throw new Error("Division by zero");
          value = a / b;
          break;
        default:
          throw new Error(`Unsupported operator ${token}`);
      }
      stack.push(value);
    }
    if (stack.length !== 1) throw new Error("Malformed expression");
    return stack[0];
  };

  // High-level evaluator: tokenize -> RPN -> eval, returns formatted string
  const evaluateExpression = (expr) => {
    if (!expr || expr.trim() === "") throw new Error("Empty expression");
    const tokens = tokenize(expr);
    const rpn = toRPN(tokens);
    const value = evalRPN(rpn);
    if (!Number.isFinite(value)) throw new Error("Evaluation produced non-finite number");
    return formatNumber(value);
  };

  // Button click handler
  const handleButtonClick = (val) => {
    setError(null); // clear previous error UI
    if (val === "C") {
      setInput("");
      setResult(null);
      setError(null);
      return;
    }

    if (val === "=") {
      try {
        const resStr = evaluateExpression(input);
        setResult(resStr);
        setInput(resStr); // allow chaining calculations
        setError(null);
      } catch (err) {
        setError(err.message || "Error");
      }
      return;
    }

    // generic input build
    setInput((prev) => {
      // last char
      const last = prev.slice(-1);

      // if pressing operator
      if (isOperator(val)) {
        if (prev === "" && val !== "-") {
          // do not allow other operators at start except unary minus
          return prev;
        }
        if (isOperator(last)) {
          // replace last operator with new one (allow chaining)
          return prev.slice(0, -1) + val;
        }
        return prev + val;
      }

      // decimal handling: ensure only one decimal in the current number token
      if (val === ".") {
        // find last operator index
        let i = prev.length - 1;
        while (i >= 0 && !isOperator(prev[i]) && prev[i] !== "(" && prev[i] !== ")") i--;
        const currentNumber = prev.slice(i + 1);
        if (currentNumber.includes(".")) {
          return prev; // ignore extra decimal
        }
        // if currentNumber is empty, prepend '0'
        if (currentNumber === "" || currentNumber === "-") {
          return prev + "0.";
        }
        return prev + ".";
      }

      // digits
      return prev + val;
    });
  };

  // Keyboard support
  const handleKeyDown = useCallback(
    (ev) => {
      if (ev.defaultPrevented) return;
      const { key } = ev;

      if ((key >= "0" && key <= "9") || key === ".") {
        handleButtonClick(key);
        ev.preventDefault();
        return;
      }
      if (["+", "-", "*", "/"].includes(key)) {
        handleButtonClick(key);
        ev.preventDefault();
        return;
      }
      if (key === "Enter" || key === "=") {
        handleButtonClick("=");
        ev.preventDefault();
        return;
      }
      if (key === "Backspace") {
        setInput((prev) => prev.slice(0, -1));
        ev.preventDefault();
        return;
      }
      if (key === "Escape") {
        handleButtonClick("C");
        ev.preventDefault();
      }
    },
    [] // stable
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  // Clear transient error when input changes
  useEffect(() => {
    if (error) {
      // keep the error until user modifies input
    }
  }, [input, error]);

  // Buttons layout
  const buttons = [
    ["C", "(", ")", "/"],
    ["7", "8", "9", "*"],
    ["4", "5", "6", "-"],
    ["1", "2", "3", "+"],
    ["0", ".", "="],
  ];

  return (
    <div className="calc" role="application" aria-label="Simple calculator">
      <div className="display" aria-live="polite">
        <div className="expr" title={input}>
          {input || "0"}
        </div>
        <div className={`value ${error ? "error" : ""}`}>
          {error ? `Error: ${error}` : result !== null ? `= ${result}` : ""}
        </div>
      </div>

      <div className="keypad">
        {buttons.map((row, rIdx) => (
          <div className="keypad-row" key={`row-${rIdx}`}>
            {row.map((btn) => {
              const isOp = isOperator(btn) || ["=", "C", "(", ")"].includes(btn) || btn === "/";
              const className =
                btn === "C"
                  ? "btn clear"
                  : btn === "="
                  ? "btn equals"
                  : isOp
                  ? "btn op"
                  : btn === "0"
                  ? "btn zero"
                  : "btn";
              return (
                <button
                  key={btn + rIdx}
                  type="button"
                  className={className}
                  onClick={() => handleButtonClick(btn)}
                  aria-label={
                    btn === "C" ? "Clear" : btn === "=" ? "Equals" : `Button ${btn}`
                  }
                >
                  {btn}
                </button>
              );
            })}
            {/* For last row where '=' spans, ensure layout handled in CSS */}
          </div>
        ))}
      </div>
    </div>
  );
}