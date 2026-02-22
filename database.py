from datetime import datetime
import uuid

# In-memory storage for dummy data
expenses = [
    {
        "id": str(uuid.uuid4()),
        "description": "Groceries",
        "amount": 120.50,
        "type": "expense",
        "date": datetime.now().isoformat()
    },
    {
        "id": str(uuid.uuid4()),
        "description": "Salary",
        "amount": 3000.00,
        "type": "income",
        "date": datetime.now().isoformat()
    },
    {
        "id": str(uuid.uuid4()),
        "description": "Electricity Bill",
        "amount": 80.00,
        "type": "expense",
        "date": datetime.now().isoformat()
    }
]

def get_all_transactions():
    """Retrieve all mock transactions, sorted by date (newest first)."""
    # Simple sort for dummy data by datetime string
    return sorted(expenses, key=lambda x: x["date"], reverse=True)

def add_transaction(description, amount, tx_type):
    """Add a new transaction to the mock list."""
    new_tx = {
        "id": str(uuid.uuid4()),
        "description": description,
        "amount": float(amount),
        "type": tx_type,  # 'income' or 'expense'
        "date": datetime.now().isoformat()
    }
    expenses.append(new_tx)
    return new_tx

def get_balance():
    """Calculate the total balance based on income and expenses."""
    balance = 0.0
    for tx in expenses:
        if tx["type"] == "income":
            balance += tx["amount"]
        elif tx["type"] == "expense":
            balance -= tx["amount"]
    return balance
