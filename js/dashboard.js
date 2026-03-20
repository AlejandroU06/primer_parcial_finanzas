document.addEventListener('DOMContentLoaded', () => {
    const currentDateElem = document.getElementById('currentDate');
    const totalIngresosElem = document.getElementById('totalIngresos');
    const totalGastosElem = document.getElementById('totalGastos');
    const balanceTotalElem = document.getElementById('balanceTotal');
    const recentTransactionsElem = document.getElementById('recentTransactions');

    // Set Date
    const today = new Date();
    currentDateElem.textContent = today.toLocaleDateString('es-ES', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });

    async function init() {
        if (!auth.isAuthenticated()) {
            window.location.href = 'login.html';
            return;
        }

        let workspaceId = workspace.getActiveId();
        if (!workspaceId) {
            workspaceId = await workspace.autoSelect();
            if (!workspaceId) {
                window.location.href = 'workspaces.html';
                return;
            }
        }

        const wsInfoElem = document.getElementById('workspace-info');
        if (wsInfoElem) {
            wsInfoElem.textContent = localStorage.getItem('workspaceName') || `ID: ${workspaceId}`;
        }

        await loadDashboardData();
    }

    async function loadDashboardData() {
        try {
            const year = new Date().getFullYear();
            const summary = await api.get(`/api/dashboard/resumen-mensual?workspaceId=${workspace.getActiveId()}&anio=${year}`);
            const ingresos = summary.totalIngresos || 0;
            const gastos = summary.totalGastos || 0;
            const balance = ingresos - gastos;

            totalIngresosElem.textContent = `$${ingresos.toLocaleString('es-CO')}`;
            totalGastosElem.textContent = `$${gastos.toLocaleString('es-CO')}`;
            balanceTotalElem.textContent = `$${balance.toLocaleString('es-CO')}`;
            balanceTotalElem.style.color = balance >= 0 ? 'var(--success)' : 'var(--error)';

            const transactions = await api.get('/api/transactions');
            renderTransactions(transactions.slice(0, 5));

        } catch (error) {
            console.error('Error loading dashboard:', error);
            recentTransactionsElem.innerHTML = '<p class="error-msg">Error al cargar datos.</p>';
        }
    }

    function renderTransactions(list) {
        if (!list || list.length === 0) {
            recentTransactionsElem.innerHTML = '<p style="text-align:center; color:var(--text-muted);">No hay movimientos recientes.</p>';
            return;
        }

        recentTransactionsElem.innerHTML = '';
        list.forEach(tx => {
            const item = document.createElement('div');
            item.className = 'transaction-item';
            const isIncome = tx.tipo === 'INGRESO';

            item.innerHTML = `
                <div class="transaction-info">
                    <h4>${tx.descripcion || 'Sin descripción'}</h4>
                    <p>${tx.categoriaNombre || 'Categoría'} • ${tx.fecha}</p>
                </div>
                <div class="transaction-monto ${isIncome ? 'income' : 'expense'}">
                    ${isIncome ? '+' : '-'}$${tx.monto.toLocaleString('es-CO')}
                </div>
            `;
            recentTransactionsElem.appendChild(item);
        });
    }

    init();
});
