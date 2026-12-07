
// PERSONAL EXPENSES TRACKER
// Data Storage
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let monthlyBudget = Number(localStorage.getItem("monthlyBudget")) || 0;

// HTML Elements
const form = document.getElementById("transactionForm");
const typeInput = document.getElementById("type");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const descriptionInput = document.getElementById("description");

let editingId = null;

// Set Today's Date
dateInput.value = new Date().toISOString().split("T")[0];

// Save Data
function saveData() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
    localStorage.setItem("monthlyBudget", monthlyBudget);
}

// Calculate Totals
function calculateTotals() {
    let income = 0;
    let expenses = 0;

    transactions.forEach(item => {
        if (item.type === "income") {
            income += item.amount;
        } else {
            expenses += item.amount;
        }
    });

    document.getElementById("income").textContent =
        "Rs. " + income.toFixed(2);

    document.getElementById("expenses").textContent =
        "Rs. " + expenses.toFixed(2);

    document.getElementById("balance").textContent =
        "Rs. " + (income - expenses).toFixed(2);

    updateSummary();
    updateBudget();
  updateReports();
}

// Add or Edit Transaction
form.addEventListener("submit", function(event) {
    event.preventDefault();

    const amount = Number(amountInput.value);

    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid amount.");
        return;
    }

    const transaction = {
        id: editingId || Date.now(),
        type: typeInput.value,
        amount: amount,
        category: categoryInput.value,
        date: dateInput.value,
        description: descriptionInput.value.trim()
    };

    if (editingId !== null) {
        const index = transactions.findIndex(
            item => item.id === editingId
        );

        if (index !== -1) {
            transactions[index] = transaction;
        }

        editingId = null;
        form.querySelector("button[type='submit']").textContent =
            "Add Transaction";
    } else {
        transactions.push(transaction);
    }

    saveData();
    renderTransactions();
    calculateTotals();

    form.reset();
    dateInput.value = new Date().toISOString().split("T")[0];

    alert("Transaction saved successfully!");
});

// Create Search Box
const transactionSection = document.getElementById("transactions");

const searchBox = document.createElement("input");
searchBox.type = "search";
searchBox.placeholder = "Search by category or description...";
searchBox.style.marginBottom = "15px";

transactionSection.insertBefore(
    searchBox,
    document.getElementById("transactionList")
);

searchBox.addEventListener("input", renderTransactions);

// Display Transactions
function renderTransactions() {
    const list = document.getElementById("transactionList");
    const search = searchBox.value.toLowerCase();

    list.replaceChildren();

    const filtered = transactions.filter(item =>
        item.category.toLowerCase().includes(search) ||
        item.description.toLowerCase().includes(search) ||
        item.type.toLowerCase().includes(search)
    );

    if (filtered.length === 0) {
        list.textContent = "No transactions found.";
        return;
    }

    filtered.slice().reverse().forEach(item => {
        const card = document.createElement("div");
        card.style.background = "#252c3b";
        card.style.padding = "15px";
        card.style.marginBottom = "12px";
        card.style.borderRadius = "8px";

        const heading = document.createElement("h3");
        heading.textContent =
            item.type.toUpperCase() + " - " + item.category;

        const amount = document.createElement("p");
        amount.textContent =
            "Amount: Rs. " + item.amount.toFixed(2);

        const date = document.createElement("p");
        date.textContent = "Date: " + item.date;

        const description = document.createElement("p");
        description.textContent =
            "Description: " + (item.description || "None");

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.onclick = () => editTransaction(item.id);

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.style.marginLeft = "8px";
        deleteButton.onclick = () => deleteTransaction(item.id);

        card.append(heading, amount, date, description,
            editButton, deleteButton);

        list.appendChild(card);
    });
}

// Edit Transaction
function editTransaction(id) {
    const item = transactions.find(t => t.id === id);

    if (!item) return;

    editingId = id;

    typeInput.value = item.type;
    amountInput.value = item.amount;
    categoryInput.value = item.category;
    dateInput.value = item.date;
    descriptionInput.value = item.description;

    form.querySelector("button[type='submit']").textContent =
        "Update Transaction";

    document.getElementById("add-expense").scrollIntoView({
        behavior: "smooth"
    });
}

// Delete Transaction
function deleteTransaction(id) {
    if (!confirm("Are you sure you want to delete this transaction?")) {
        return;
    }

    transactions = transactions.filter(item => item.id !== id);

    saveData();
    renderTransactions();
    calculateTotals();
}

// Save Monthly Budget
document.getElementById("saveBudget").addEventListener("click", function() {
    const amount = Number(
        document.getElementById("budgetAmount").value
    );

    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid budget.");
        return;
    }

    monthlyBudget = amount;
    saveData();

    document.getElementById("budgetAmount").value = "";

    updateBudget();
    alert("Monthly budget saved successfully!");
});

// Monthly Budget Status
function updateBudget() {
    const now = new Date();

    const monthlyExpenses = transactions
        .filter(item => {
            const d = new Date(item.date + "T00:00:00");

            return item.type === "expense" &&
                d.getMonth() === now.getMonth() &&
                d.getFullYear() === now.getFullYear();
        })
        .reduce((total, item) => total + item.amount, 0);

    const status = document.getElementById("budgetStatus");

    if (monthlyBudget <= 0) {
        status.textContent = "No budget set.";
        return;
    }

    const remaining = monthlyBudget - monthlyExpenses;

    status.textContent =
        "Budget: Rs. " + monthlyBudget.toFixed(2) +
        " | Spent: Rs. " + monthlyExpenses.toFixed(2) +
        " | Remaining: Rs. " + remaining.toFixed(2);
}

// Financial Summary
function updateSummary() {
    const now = new Date();

    const currentMonth = transactions.filter(item => {
        const d = new Date(item.date + "T00:00:00");

        return d.getMonth() === now.getMonth() &&
            d.getFullYear() === now.getFullYear();
    });

    const income = currentMonth
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + item.amount, 0);

    const expenses = currentMonth
        .filter(item => item.type === "expense")
        .reduce((sum, item) => sum + item.amount, 0);

    document.getElementById("summary").textContent =
        "This Month's Income: Rs. " + income.toFixed(2) +
        " | This Month's Expenses: Rs. " + expenses.toFixed(2) +
        " | Monthly Balance: Rs. " + (income - expenses).toFixed(2);
}

// Start Website
renderTransactions();
calculateTotals();

// REPORTS SECTION

function updateReports() {
    const today = new Date();
    const currentMonth = today.getFullYear() + "-" +
        String(today.getMonth() + 1).padStart(2, "0");

    let reportIncome = 0;
    let reportExpenses = 0;
    let categoryTotals = {};

    transactions.forEach(item => {
        if (!item.date || !item.date.startsWith(currentMonth)) {
            return;
        }

        if (item.type === "income") {
            reportIncome += Number(item.amount);
        } else {
            reportExpenses += Number(item.amount);

            const category = item.category || "Other";
            categoryTotals[category] =
                (categoryTotals[category] || 0) + Number(item.amount);
        }
    });

    document.getElementById("reportIncome").textContent =
        "Rs. " + reportIncome.toFixed(2);

    document.getElementById("reportExpenses").textContent =
        "Rs. " + reportExpenses.toFixed(2);

    document.getElementById("reportBalance").textContent =
        "Rs. " + (reportIncome - reportExpenses).toFixed(2);

    const categoryReport = document.getElementById("categoryReport");

    categoryReport.innerHTML = "";

    if (Object.keys(categoryTotals).length === 0) {
        categoryReport.textContent = "No expenses this month.";
    } else {
        for (const category in categoryTotals) {
            const p = document.createElement("p");
            p.textContent = category + ": Rs. " +
                categoryTotals[category].toFixed(2);
            categoryReport.appendChild(p);
        }
    }
}

// DOWNLOAD REPORT


function copyReport() {
    updateReports();

    const reportText =
        document.getElementById("reports").innerText;

    const textArea = document.createElement("textarea");
    textArea.value = reportText;

    document.body.appendChild(textArea);
    textArea.select();

    try {
        document.execCommand("copy");
        alert("Report copied successfully!");
    } catch (error) {
        alert("Copy failed. Please try again.");
    }

    document.body.removeChild(textArea);
}



