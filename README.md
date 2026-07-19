# 💸 BillBuddy — Smart Bill Splitting

> Split bills with friends effortlessly. Track expenses, settle debts, and never argue about money again.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![License: MIT](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)

## ✨ Features

### Core
- **Create Groups** — Organize expenses by trips, roommates, dinners, etc.
- **Add Members** — Add friends with auto-generated avatar colors
- **Smart Expense Splitting** — Split equally, by exact amounts, or by percentage
- **Minimum Transaction Settlement** — Our greedy algorithm finds the fewest payments needed to settle all debts
- **Expense Categories** — Track spending across food, transport, shopping, entertainment, and more

### Premium UI/UX
- 🌙 **Dark Mode** with glassmorphism design
- 📊 **Interactive Charts** — Donut charts for category breakdown, bar charts for member spending
- 🎉 **Confetti Celebration** — When all debts are settled
- 💾 **Offline Ready** — All data persisted in localStorage
- 📱 **Fully Responsive** — Beautiful on mobile, tablet, and desktop
- ⚡ **Smooth Animations** — Page transitions, count-up stats, hover effects

## 🚀 Getting Started

### Quick Start
1. Clone the repository:
   ```bash
   git clone https://github.com/YOUR_USERNAME/billbuddy.git
   ```
2. Open `index.html` in your browser. That's it!

### No Dependencies
This project is built with **pure HTML, CSS, and JavaScript** — no frameworks, no build tools, no npm install needed. Just open and use.

## 📖 How to Use

1. **Create a Group** — Give it a name (e.g., "Goa Trip 2026") and add yourself
2. **Add Members** — Add your friends to the group
3. **Log Expenses** — Enter what was spent, who paid, and how to split it
4. **View Balances** — See who owes whom at a glance with visual charts
5. **Settle Up** — The app calculates the minimum transactions needed. Mark them as done and celebrate! 🎉

## 🧠 Settlement Algorithm

BillBuddy uses a **greedy debt simplification** algorithm:

1. Calculate net balance for each member (total paid − total owed)
2. Separate members into creditors (+ve) and debtors (−ve)
3. Match the largest debtor with the largest creditor
4. Transfer the minimum of their absolute balances
5. Repeat until all debts are settled

**Result:** Minimum possible transactions. For example, if A owes B ₹100 and B owes C ₹100, instead of 2 payments, BillBuddy says: "A pays C ₹100 directly" — just 1 transaction!

## 🛠️ Tech Stack

| Technology | Purpose |
|------------|---------|
| HTML5 | Semantic structure with SEO meta tags |
| CSS3 | Custom properties, glassmorphism, animations, responsive grid |
| Vanilla JS | State management, DOM rendering, Canvas charts, settlement algorithm |
| localStorage | Client-side data persistence |
| Google Fonts | Inter typeface for clean typography |
| Canvas API | Donut and bar charts rendered without any library |

## 📁 Project Structure

```
billbuddy/
├── index.html      # Main HTML with all screens and modals
├── style.css       # Complete dark theme with glassmorphism
├── app.js          # Application logic, charts, and algorithms
├── README.md       # You're reading this!
└── LICENSE         # MIT License
```

## 🤝 Contributing

Contributions are welcome! Feel free to:
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

## 💖 Acknowledgments

- Design inspired by modern fintech apps
- Built with love and lots of chai ☕

---

<p align="center">
  <b>If you found this useful, give it a ⭐ on GitHub!</b>
</p>
