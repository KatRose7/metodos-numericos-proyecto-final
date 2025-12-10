/* Detectar qué página está activa */
document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("taylor-app")) initTaylor();
  if (document.getElementById("jacobi-app")) initJacobi();
  if (document.getElementById("newton-app")) initNewton();
});

/* ----------------------------------------- */
/*      1) TAYLOR – Aproximación             */
/* ----------------------------------------- */

function initTaylor() {
  const app = document.getElementById("taylor-app");

  app.innerHTML = `
    <label>Función:
      <select id="tf">
        <option value="exp">e^x</option>
        <option value="sin">sin(x)</option>
        <option value="cos">cos(x)</option>
      </select>
    </label>

    <label>Punto x₀:
      <input id="tx0" type="number" value="0">
    </label>

    <label>Evaluar en x:
      <input id="tx" type="number" value="0.07">
    </label>

    <label>Grado:
      <input id="tn" type="number" min="1" max="5" value="3">
    </label>

    <button onclick="calcTaylor()">Calcular aproximación</button>

    <div class="result" id="taylor-result">Resultado aquí…</div>
  `;
}

function factorial(n) {
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

function calcTaylor() {
  const f = document.getElementById("tf").value;
  const x0 = parseFloat(document.getElementById("tx0").value);
  const x = parseFloat(document.getElementById("tx").value);
  const n = parseInt(document.getElementById("tn").value);
  const res = document.getElementById("taylor-result");

  const funcs = {
    exp: {
      real: Math.exp,
      derivs: [Math.exp, Math.exp, Math.exp, Math.exp, Math.exp]
    },
    sin: {
      real: Math.sin,
      derivs: [
        Math.cos,
        x => -Math.sin(x),
        x => -Math.cos(x),
        Math.sin,
        Math.cos
      ]
    },
    cos: {
      real: Math.cos,
      derivs: [
        x => -Math.sin(x),
        x => -Math.cos(x),
        Math.sin,
        Math.cos,
        x => -Math.sin(x)
      ]
    }
  };

  let approx = 0;
  for (let k = 0; k <= n; k++) {
    const dk = k === 0 ? funcs[f].real(x0) : funcs[f].derivs[k - 1](x0);
    approx += dk * ((x - x0) ** k) / factorial(k);
  }

  const realVal = funcs[f].real(x);
  const error = Math.abs(realVal - approx);

  res.innerHTML = `
    <strong>Resultado:</strong><br>
    f(x) real = ${realVal.toFixed(8)}<br>
    Taylor ≈ ${approx.toFixed(8)}<br>
    Error = ${error.toExponential(4)}
  `;
}

/* ----------------------------------------- */
/*      2) MÉTODO DE JACOBI                  */
/* ----------------------------------------- */

function initJacobi() {
  const app = document.getElementById("jacobi-app");

  app.innerHTML = `
    <p>Introduce los coeficientes del sistema A·x = b:</p>

    <table>
      <tr>
        <td><input id="a00" value="10"></td>
        <td><input id="a01" value="-1"></td>
        <td><input id="a02" value="2"></td>
        <td>| <input id="b0" value="6"></td>
      </tr>
      <tr>
        <td><input id="a10" value="1"></td>
        <td><input id="a11" value="11"></td>
        <td><input id="a12" value="-1"></td>
        <td>| <input id="b1" value="7"></td>
      </tr>
      <tr>
        <td><input id="a20" value="2"></td>
        <td><input id="a21" value="1"></td>
        <td><input id="a22" value="9"></td>
        <td>| <input id="b2" value="8"></td>
      </tr>
    </table>

    <button onclick="runJacobi()">Ejecutar Jacobi</button>

    <div class="result" id="jacobi-result"></div>
  `;
}

function runJacobi() {
  const A = [
    [val("a00"), val("a01"), val("a02")],
    [val("a10"), val("a11"), val("a12")],
    [val("a20"), val("a21"), val("a22")]
  ];

  const b = [val("b0"), val("b1"), val("b2")];

  let x = [0, 0, 0];
  let xnew = [0, 0, 0];
  const tol = 0.0001;
  const maxIter = 25;

  const hist = [];

  for (let k = 0; k < maxIter; k++) {
    for (let i = 0; i < 3; i++) {
      let sum = 0;
      for (let j = 0; j < 3; j++)
        if (j !== i) sum += A[i][j] * x[j];

      xnew[i] = (b[i] - sum) / A[i][i];
    }

    const diff = Math.max(
      Math.abs(xnew[0] - x[0]),
      Math.abs(xnew[1] - x[1]),
      Math.abs(xnew[2] - x[2])
    );

    hist.push({
      k,
      x1: xnew[0],
      x2: xnew[1],
      x3: xnew[2],
      diff
    });

    x = [...xnew];
    if (diff < tol) break;
  }

  const res = document.getElementById("jacobi-result");

  let table = `
    <table>
      <tr>
        <th>Iter</th><th>x₁</th><th>x₂</th><th>x₃</th><th>Error</th>
      </tr>
  `;

  hist.forEach(r => {
    table += `
      <tr>
        <td>${r.k}</td>
        <td>${r.x1.toFixed(6)}</td>
        <td>${r.x2.toFixed(6)}</td>
        <td>${r.x3.toFixed(6)}</td>
        <td>${r.diff.toExponential(3)}</td>
      </tr>
    `;
  });

  table += `</table>`;

  res.innerHTML = `
    <strong>Solución aproximada:</strong><br>
    x₁ = ${x[0].toFixed(6)}<br>
    x₂ = ${x[1].toFixed(6)}<br>
    x₃ = ${x[2].toFixed(6)}<br>
    ${table}
  `;
}

function val(id) {
  return parseFloat(document.getElementById(id).value);
}

/* ----------------------------------------- */
/*      3) INTERPOLACIÓN DE NEWTON           */
/* ----------------------------------------- */

function initNewton() {
  const app = document.getElementById("newton-app");

  app.innerHTML = `
    <p>Introduce 4 puntos (x, y):</p>

    <table>
      <tr><th>x</th><th>y</th></tr>
      <tr><td><input id="x0" value="0"></td><td><input id="y0" value="15"></td></tr>
      <tr><td><input id="x1" value="1"></td><td><input id="y1" value="17"></td></tr>
      <tr><td><input id="x2" value="2"></td><td><input id="y2" value="20"></td></tr>
      <tr><td><input id="x3" value="3"></td><td><input id="y3" value="24"></td></tr>
    </table>

    <label>Evaluar en x:
      <input id="xeval" value="1.5">
    </label>

    <button onclick="runNewton()">Interpolar</button>

    <div class="result" id="newton-result"></div>
  `;
}

function runNewton() {
  const xs = [val("x0"), val("x1"), val("x2"), val("x3")];
  const ys = [val("y0"), val("y1"), val("y2"), val("y3")];

  const n = xs.length;
  const dd = Array.from({ length: n }, () => Array(n).fill(0));

  for (let i = 0; i < n; i++) dd[0][i] = ys[i];

  for (let j = 1; j < n; j++) {
    for (let i = 0; i < n - j; i++) {
      dd[j][i] = (dd[j - 1][i + 1] - dd[j - 1][i]) /
                 (xs[i + j] - xs[i]);
    }
  }

  const xEval = val("xeval");
  let P = dd[0][0];
  let prod = 1;

  for (let j = 1; j < n; j++) {
    prod *= (xEval - xs[j - 1]);
    P += dd[j][0] * prod;
  }

  const res = document.getElementById("newton-result");

  res.innerHTML = `
    <strong>Resultado:</strong><br>
    P(${xEval}) ≈ ${P.toFixed(6)}<br><br>
    <strong>Diferencias divididas:</strong>
    <pre>${JSON.stringify(dd, null, 2)}</pre>
  `;
}
