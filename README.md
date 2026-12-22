<a id="readme-top"></a>

<div align="center">

<img src="docs/images/statmos-banner.svg" alt="Statmos — Interactive Statistics & Probability Visualizer" width="900" />

# 📊 Statmos

[![Typing SVG](https://readme-typing-svg.demolab.com/?font=Fira+Code&weight=600&size=26&duration=2800&pause=900&color=2563EB&center=true&vCenter=true&width=850&height=55&lines=Explore+Probability+Distributions;Visualize+PMF+%C2%B7+PDF+%C2%B7+CDF;Calculate+Probabilities+Interactively)](https://github.com/kasrakr/Statmos)

An **interactive statistics and probability visualizer** for exploring six fundamental distributions. Adjust parameters, inspect their behavior through live charts, review statistical properties, and calculate probabilities — all directly in your browser.

<p>
  <a href="https://kasrakr.github.io/Statmos/">
    <img src="https://img.shields.io/badge/🌐_Live_Demo-Open_Statmos-2563EB?style=for-the-badge" alt="Live Demo" />
  </a>
  <a href="https://github.com/kasrakr/Statmos">
    <img src="https://img.shields.io/badge/GitHub-Source_Code-181717?style=for-the-badge&logo=github&logoColor=white" alt="Source Code" />
  </a>
</p>

<p>
  <img src="https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 18" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-5-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Recharts-2-22A699?style=for-the-badge" alt="Recharts" />
  <img src="https://img.shields.io/github/license/kasrakr/Statmos?style=for-the-badge" alt="License" />
  <img src="https://img.shields.io/github/last-commit/kasrakr/Statmos?style=for-the-badge" alt="Last commit" />
</p>

<p>
  <img src="https://visitor-badge.laobi.icu/badge?page_id=kasrakr.Statmos" alt="Visitors" />
</p>

**Made by Kasra Karimian**

</div>

---

## 📖 Table of Contents

- [About the Project](#-about-the-project)
- [Supported Distributions](#-supported-distributions)
- [Features](#-features)
- [Screenshots](#-screenshots)
- [How It Works](#-how-it-works)
- [Mathematical Reliability](#-mathematical-reliability)
- [Tech Stack](#-tech-stack)
- [Getting Started](#-getting-started)
- [Deployment](#-deployment)
- [Project Structure](#-project-structure)
- [License](#-license)
- [Contact](#-contact)

---

## 🧭 About the Project

Statistics and probability become easier to understand when abstract formulas can be explored visually. **Statmos** brings the concepts behind common probability distributions into one interactive workspace.

Choose a distribution, change its parameters, and immediately see how its probability chart, cumulative distribution, summary statistics, and calculated probabilities respond. The goal is to connect the mathematical definition of each distribution with its visual behavior and practical calculations.

Statmos is a **frontend-only application**: calculations run in the browser, with no backend, accounts, or runtime network requests. Fonts are bundled with the project.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## 📚 Supported Distributions

Statmos currently supports six distributions, organized into two groups:

| Type | Distribution | Parameters | Description |
|:---:|---|---|---|
| Discrete | **Bernoulli** | `p` | Models a single trial with two possible outcomes: success or failure. |
| Discrete | **Binomial** | `n`, `p` | Models the number of successes in a fixed number of independent trials. |
| Discrete | **Poisson** | `λ` | Models the number of events occurring in a fixed interval. |
| Continuous | **Normal** | `μ`, `σ` | A symmetric, bell-shaped distribution defined by its mean and standard deviation. |
| Continuous | **Uniform** | `a`, `b` | Assigns equal density across an interval. |
| Continuous | **Exponential** | `λ` | Models waiting times between events in a Poisson process. |

---

## ✨ Features

| | Feature | Description |
|:---:|---|---|
| 📊 | **Interactive PMF / PDF** | View probability mass bars for discrete distributions and density curves for continuous distributions. |
| 📈 | **Cumulative Distribution (CDF)** | Switch between the PMF/PDF and CDF to understand cumulative probability. |
| 🎯 | **Probability Calculator** | Calculate point, lower-tail, upper-tail, and interval probabilities with the relevant region highlighted on the chart. |
| 🧮 | **Summary Statistics** | Explore mean, variance, standard deviation, mode, skewness, and excess kurtosis. |
| ⚙️ | **Live Parameters** | Change distribution parameters and see charts, statistics, and probabilities update immediately. |
| ✅ | **Input Validation** | Enforce valid parameter ranges and explain the meaning and constraints of each parameter. |
| 🌗 | **Light & Dark Themes** | Switch between light and dark appearances. The selected theme is remembered by the browser. |
| 📱 | **Responsive Layout** | Use the visualizer on desktop, tablet, or mobile screens. |
| 🧪 | **Mathematical Tests** | Run automated checks against textbook values, jStat, numerical calculations, and internal consistency rules. |
| 🚀 | **Live Deployment** | Access the application through GitHub Pages without installing anything. |

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## 🖼️ Screenshots

### 1. Bernoulli — PMF and Parameters

Explore the probability of success and failure, adjust `p`, and inspect the resulting probability mass function.

<div align="center">
  <img src="docs/images/bernoulli-light.webp" alt="Statmos showing the Bernoulli distribution, parameter panel, PMF chart, and summary statistics in light mode" width="900" />
</div>

### 2. Normal — PDF and Interval Probability

View the normal density curve and highlight an interval to see the corresponding probability represented as an area under the curve.

<div align="center">
  <img src="docs/images/normal-light.webp" alt="Statmos showing the Normal distribution, PDF curve, parameter panel, and highlighted interval probability in light mode" width="900" />
</div>

### 3. Poisson — PMF and Probability Calculator

Inspect discrete event probabilities, compare the distribution's statistics, and calculate the probability of an inclusive interval.

<div align="center">
  <img src="docs/images/poisson-light.webp" alt="Statmos showing the Poisson distribution, highlighted PMF outcomes, statistics, and probability calculator" width="900" />
</div>

### 4. Dark Theme

The same interactive workspace is also available in a dark theme.

<div align="center">
  <img src="docs/images/normal-dark.webp" alt="Statmos showing the Normal distribution and CDF chart in dark mode" width="900" />
</div>

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## ⚙️ How It Works

The main workflow is designed to be straightforward:

1. **Choose a distribution** from the sidebar or search for it by name.
2. **Configure its parameters** using the parameter panel. Each parameter includes validation and a short explanation.
3. **Explore the visualization** by switching between the PMF/PDF and CDF charts.
4. **Inspect the statistics** calculated for the selected distribution and parameter values.
5. **Calculate a probability** by selecting an event such as `P(X = x)`, `P(X < x)`, `P(X ≤ x)`, `P(X > x)`, `P(X ≥ x)`, or `P(a ≤ X ≤ b)`.

The chart automatically highlights the outcomes or interval used by the probability calculator, connecting the numerical result to the visual representation.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## 🧪 Mathematical Reliability

The calculations are implemented in the application rather than delegated to a runtime statistics service. The project includes specific handling for discrete and continuous distributions, numerical edge cases, and probability boundaries.

### Probability and numerical handling

- **Discrete boundaries are handled exactly.** For an integer-valued random variable, `P(X < x)` is computed as `F(⌈x⌉ − 1)`, and `P(X ≥ x)` as `1 − F(⌈x⌉ − 1)`. For a non-integer `x`, `P(X = x) = 0`.
- **Continuous point probabilities are treated correctly.** For continuous distributions, `P(X = x) = 0`. The PDF represents density, not the probability of an exact point.
- **Stable CDF calculations.** Binomial and Poisson CDFs use the regularized incomplete beta and gamma functions. The normal CDF uses the incomplete gamma function.
- **Upper-tail accuracy.** Survival functions are used for upper-tail probabilities instead of relying on `1 − F`, which helps avoid cancellation in extreme tails.
- **Clear statistical definitions.** Kurtosis is reported as *excess kurtosis*, for which the normal distribution has a value of zero. Statistics that are undefined for a particular parameter configuration are shown as undefined.

### Automated verification

Run `npm test` to execute `scripts/verify-math.ts`. The verification script checks:

1. Values calculated independently from textbook examples.
2. Agreement with [jStat](https://github.com/jstat/jstat), which is a development dependency and is not shipped with the application.
3. Internal consistency, including PMFs summing to one, CDFs matching cumulative PMF sums, and `CDF + survival = 1`.
4. Mean, variance, skewness, and kurtosis against brute-force summation for discrete distributions or numerical integration for continuous distributions.
5. Probability-calculator results against brute-force sums and CDF differences, including non-integer boundaries.
6. Parameter validation and chart data free of `NaN` and `Infinity`.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## 🧱 Tech Stack

<div align="center">

<img src="https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React" />
<img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
<img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
<img src="https://img.shields.io/badge/Recharts-22A699?style=for-the-badge" alt="Recharts" />
<img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
<img src="https://img.shields.io/badge/Lucide-Icons-F8FAFC?style=for-the-badge" alt="Lucide Icons" />

</div>

| Layer | Technology |
|---|---|
| UI library | React 18 |
| Language | TypeScript |
| Build tool & dev server | Vite |
| Charts | Recharts |
| Styling | Tailwind CSS and project CSS |
| Icons | Lucide React |
| Fonts | Instrument Sans and JetBrains Mono (bundled) |
| Mathematical verification | jStat (development dependency) |
| Hosting & CI/CD | GitHub Pages and GitHub Actions |

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## 🚀 Getting Started

### Prerequisites

- **Node.js 20 or newer**
- **npm** (included with Node.js)

### Run locally

```bash
# Clone the repository
git clone https://github.com/kasrakr/Statmos.git

# Open the project directory
cd Statmos

# Install dependencies
npm install

# Start the development server
npm run dev
```

Open the local URL printed by Vite (by default, `http://localhost:5173`).

### Available scripts

| Command | Description |
|---|---|
| `npm install` | Install project dependencies. |
| `npm run dev` | Start the Vite development server. |
| `npm run build` | Run TypeScript project checks and create a production build in `dist/`. |
| `npm run preview` | Preview the production build locally. |
| `npm test` | Run the mathematical verification script. |

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## 🌐 Deployment

Statmos is deployed on **GitHub Pages** and can be accessed here:

<div align="center">

[![Open Live Demo](https://img.shields.io/badge/OPEN_LIVE_DEMO-2563EB?style=for-the-badge&logo=githubpages&logoColor=white)](https://kasrakr.github.io/Statmos/)

**https://kasrakr.github.io/Statmos/**

</div>

The repository includes a GitHub Actions workflow at `.github/workflows/deploy.yml`. When changes are pushed to `main`, the workflow installs dependencies, runs the production build, and deploys the generated `dist/` directory to GitHub Pages. It can also be started manually through the Actions tab.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## 📂 Project Structure

```text
Statmos/
├── .github/
│   └── workflows/
│       └── deploy.yml          # GitHub Pages deployment workflow
├── public/                     # Static assets
├── scripts/
│   └── verify-math.ts          # Mathematical verification tests
├── src/
│   ├── components/             # Sidebar, charts, controls, statistics, calculator
│   ├── distributions/          # Distribution definitions and validation
│   ├── hooks/                  # Theme hook
│   ├── lib/                    # Probability functions, chart data, formatting
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
├── vite.config.ts
└── README.md
```

### Adding another distribution

The distribution logic is organized around a shared `Distribution` interface in `src/distributions/types.ts`. To add a distribution:

1. Create a new implementation in `src/distributions/`.
2. Implement the shared `Distribution` interface and its validation rules.
3. Register the distribution in `src/distributions/index.ts`.

The sidebar, parameter panel, charts, statistics, and probability calculator use the distribution registry, so a new implementation can plug into the existing interface.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## ⚠️ Design Notes & Limits

- **Browser-based calculations:** the application does not require a backend, account, or runtime API connection.
- **Parameter limits:** to keep chart ranges readable, the Binomial parameter `n` is limited to 5,000 and the Poisson rate `λ` to 2,000.
- **Input constraints:** probabilities must be in `[0, 1]`, standard deviation and rate parameters must be positive, the Binomial trial count must be a non-negative integer, and Uniform parameters must satisfy `a < b`.
- **Continuous distributions:** PDF values represent density. The probability of an exact point is zero; interval probabilities are calculated from the CDF.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## 📄 License

Distributed under the **MIT License**. See [`LICENSE`](./LICENSE) for details.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## 📬 Contact

**Kasra Karimian**

<div align="center">

<a href="https://github.com/kasrakr">
  <img src="https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub profile" />
</a>
<a href="https://linkedin.com/in/kasrakarimian">
  <img src="https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn profile" />
</a>

</div>

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

<details>
<summary>⭐ Star History</summary>

[![Star History Chart](https://api.star-history.com/svg?repos=kasrakr/Statmos&type=Date)](https://star-history.com/#kasrakr/Statmos&Date)

</details>

<div align="center">

If you find Statmos useful, consider giving the repository a ⭐

</div>

<img src="https://capsule-render.vercel.app/api?type=waving&height=140&color=0:2563EB,100:22C55E&section=footer" width="100%" alt="Footer gradient" />