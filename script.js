const form = document.getElementById("transactionForm");

const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const incomeDisplay = document.getElementById("income");
const expenseDisplay = document.getElementById("expense");
const balanceDisplay = document.getElementById("balance");

const transactionList = document.getElementById("transactionList");
const errorMessage = document.getElementById("error");

let transactions = [];

try {
    const savedData = JSON.parse(
        localStorage.getItem("transactions") || "[]"
    );

    if (Array.isArray(savedData)) {
        transactions = savedData.filter(t =>
            t &&
            typeof t.description === "string" &&
            Number.isFinite(t.amount) &&
            t.amount > 0 &&
            ["Income", "Expense"].includes(t.type)
        );
    }
} catch {
    transactions = [];
}

// Set today's date
dateInput.value = new Date().toISOString().slice(0, 10);


// Save transactions
function saveTransactions() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}


// Calculate summary
function updateSummary() {

    const income = transactions
        .filter(t => t.type === "Income")
        .reduce((sum, t) => sum + t.amount, 0);

    const expense = transactions
        .filter(t => t.type === "Expense")
        .reduce((sum, t) => sum + t.amount, 0);

    const balance = income - expense;

    incomeDisplay.textContent = "₹" + income.toFixed(2);
    expenseDisplay.textContent = "₹" + expense.toFixed(2);
    balanceDisplay.textContent = "₹" + balance.toFixed(2);
}


// Display transactions
function displayTransactions() {

    transactionList.replaceChildren();

    if (transactions.length === 0) {

        const message = document.createElement("p");

        message.className = "empty-message";
        message.textContent =
            "No transactions yet. Add your first transaction!";

        transactionList.appendChild(message);

        updateSummary();
        return;
    }

    transactions.forEach(function(t) {

        const row = document.createElement("div");

        row.className = "transaction " +
            (t.type === "Income" ? "income-row" : "expense-row");

        const details = document.createElement("div");
        details.className = "transaction-info";

        const title = document.createElement("strong");
        title.textContent = t.description;

        const info = document.createElement("p");
        info.textContent = t.category + " | " + t.date;

        details.append(title, info);

        const amount = document.createElement("strong");

        amount.className =
            t.type === "Income" ? "income-text" : "expense-text";

        amount.textContent =
            (t.type === "Income" ? "+" : "-") +
            "₹" + t.amount.toFixed(2);

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", function() {

            transactions = transactions.filter(
                item => item.id !== t.id
            );

            saveTransactions();
            displayTransactions();

        });

        row.append(details, amount, deleteButton);

        transactionList.appendChild(row);

    });

    updateSummary();
}


// Add transaction
form.addEventListener("submit", function(event) {

    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    if (!description || !date) {
        errorMessage.textContent =
            "Please fill all required fields.";
        return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
        errorMessage.textContent =
            "Amount must be a positive number.";
        return;
    }

    errorMessage.textContent = "";

    const transaction = {
        id: Date.now() + Math.random(),
        description: description,
        amount: amount,
        type: type,
        category: category,
        date: date
    };

    transactions.push(transaction);

    saveTransactions();
    displayTransactions();

    form.reset();

    dateInput.value = new Date().toISOString().slice(0, 10);

});


// Initial display
displayTransactions();