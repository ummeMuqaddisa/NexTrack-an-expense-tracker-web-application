document.addEventListener('DOMContentLoaded', () => {
    const balanceEl = document.getElementById('total-balance');
    const transactionListEl = document.getElementById('transaction-list');
    const form = document.getElementById('transaction-form');

    // Utility: Format currency
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    };

    // Utility: Format date
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }).format(date);
    };

    // Fetch and render balance
    const loadBalance = async () => {
        try {
            const res = await fetch('/api/balance');
            const data = await res.json();

            // Animate number (basic implementation)
            balanceEl.textContent = formatCurrency(data.balance);

            // Color code balance based on positive/negative
            if (data.balance >= 0) {
                balanceEl.style.color = 'var(--text-primary)';
            } else {
                balanceEl.style.color = 'var(--danger)';
            }

        } catch (error) {
            console.error('Error fetching balance:', error);
            balanceEl.textContent = 'Error';
        }
    };

    let allTransactions = [];
    let currentFilter = 'all';

    // Render a single transaction item
    const createTransactionElement = (tx) => {
        const div = document.createElement('div');
        div.className = `transaction-card tx-${tx.type}`;

        const sign = tx.type === 'income' ? '+' : '-';
        const icon = tx.type === 'income' ? '↓' : '↑';

        div.innerHTML = `
            <div class="tx-content-left">
                <div class="tx-icon">${icon}</div>
                <div class="tx-details">
                    <span class="tx-title">${tx.description}</span>
                    <span class="tx-time">${formatDate(tx.date)}</span>
                </div>
            </div>
            <div class="tx-value">
                ${sign}${formatCurrency(tx.amount)}
            </div>
        `;
        return div;
    };

    // Fetch transactions and store them
    const loadTransactions = async () => {
        try {
            const res = await fetch('/api/transactions');
            allTransactions = await res.json();
            renderTransactions();
        } catch (error) {
            console.error('Error fetching transactions:', error);
            transactionListEl.innerHTML = '<div class="empty-state">Failed to load transactions.</div>';
        }
    };

    // Render based on current filter state
    const renderTransactions = () => {
        transactionListEl.innerHTML = '';

        const filtered = allTransactions.filter(tx => {
            if (currentFilter === 'all') return true;
            return tx.type === currentFilter;
        });

        if (filtered.length === 0) {
            transactionListEl.innerHTML = '<div class="empty-state">No transactions match your filter.</div>';
            return;
        }

        filtered.forEach(tx => {
            const el = createTransactionElement(tx);
            transactionListEl.appendChild(el);
        });
    };

    // Setup filter buttons
    const setupFilters = () => {
        const filterBtns = document.querySelectorAll('.filter-btn');
        filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                // Update styling
                filterBtns.forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');

                // Set filter and re-render
                currentFilter = e.target.dataset.filter;
                renderTransactions();
            });
        });
    };

    setupFilters();

    // Handle form submission
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const descInput = document.getElementById('desc');
        const amountInput = document.getElementById('amount');
        const typeInput = document.querySelector('input[name="type"]:checked');

        const newTx = {
            description: descInput.value,
            amount: amountInput.value,
            type: typeInput.value
        };

        try {
            const res = await fetch('/api/transactions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(newTx)
            });

            if (res.ok) {
                // Reset form
                descInput.value = '';
                amountInput.value = '';
                descInput.focus();

                // Reload data
                await loadTransactions();
                await loadBalance();
            } else {
                const errorData = await res.json();
                alert(`Error: ${errorData.error}`);
            }
        } catch (error) {
            console.error('Error adding transaction:', error);
            alert('Failed to connect to the server.');
        }
    });

    // Initial load
    loadBalance();
    loadTransactions();
});
