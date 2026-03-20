document.addEventListener('DOMContentLoaded', () => {
    const transactionList = document.getElementById('transactionList');
    const modal = document.getElementById('transactionModal');
    const openModalBtn = document.getElementById('openModalBtn');
    const closeBtn = document.querySelector('.close');
    const transactionForm = document.getElementById('transactionForm');
    const modalError = document.getElementById('modalError');
    const activeWorkspaceElem = document.getElementById('activeWorkspace');

    // Selects
    const categoriaSelect = document.getElementById('categoriaId');
    const beneficiarioSelect = document.getElementById('beneficiarioId');

    let currentWorkspaceId; // Declare workspaceId here to be accessible globally within the DOMContentLoaded scope

    async function init() {
        if (!auth.isAuthenticated()) {
            window.location.href = 'login.html';
            return;
        }

        currentWorkspaceId = workspace.getActiveId();
        if (!currentWorkspaceId) {
            currentWorkspaceId = await workspace.autoSelect();
            if (!currentWorkspaceId) { // If autoSelect also fails to provide a workspace
                window.location.href = 'workspaces.html';
                return;
            }
        }
        if (activeWorkspaceElem) {
            activeWorkspaceElem.textContent = `Workspace ID: ${currentWorkspaceId}`;
        }

        await Promise.all([
            loadRelatedData(), // This function already loads categories and beneficiaries
            loadTransactions()
        ]);
    }

    // Set default date to today
    const fechaInput = document.getElementById('fecha');
    if (fechaInput) fechaInput.valueAsDate = new Date();

    // Modal Logic
    openModalBtn.onclick = () => {
        modal.style.display = 'block';
        modalError.textContent = '';
    };

    closeBtn.onclick = () => {
        modal.style.display = 'none';
    };

    window.onclick = (event) => {
        if (event.target == modal) {
            modal.style.display = 'none';
        }
    };

    async function loadRelatedData() {
        try {
            const [categories, beneficiaries] = await Promise.all([
                api.get(`/api/categorias?workspaceId=${currentWorkspaceId}`),
                api.get(`/api/beneficiarios?workspaceId=${currentWorkspaceId}`)
            ]);

            populateSelect(categoriaSelect, categories, 'Selecciona una categoría');
            populateSelect(beneficiarioSelect, beneficiaries, 'Selecciona un beneficiario');

            if (categories.length === 0) {
                modalError.textContent = 'Debes crear al menos una categoría primero.';
            }
        } catch (error) {
            console.error('Error loading related data:', error);
        }
    }

    function populateSelect(selectElem, list, defaultText) {
        if (!selectElem) return;
        selectElem.innerHTML = `<option value="">${defaultText}</option>`;
        list.forEach(item => {
            const option = document.createElement('option');
            option.value = item.id;
            // Handle both category (nombre) and beneficiary (nombre)
            option.textContent = item.nombre + (item.tipo ? ` (${item.tipo})` : '');
            selectElem.appendChild(option);
        });
    }

    async function loadTransactions() {
        try {
            const transactions = await api.get(`/api/transactions?workspaceId=${currentWorkspaceId}`);
            renderTransactions(transactions);
        } catch (error) {
            console.error('Error loading transactions:', error);
            transactionList.innerHTML = '<p class="error-msg">Error al cargar movimientos.</p>';
        }
    }

    function renderTransactions(list) {
        if (!list || list.length === 0) {
            transactionList.innerHTML = '<p style="text-align:center; padding: 40px; color:var(--text-muted);">No hay movimientos registrados.</p>';
            return;
        }

        transactionList.innerHTML = `
            <div class="transaction-header">
                <div>Fecha</div>
                <div>Descripción</div>
                <div>Categoría</div>
                <div>Beneficiario</div>
                <div style="text-align:right;">Monto</div>
            </div>
        `;

        list.forEach(tx => {
            const row = document.createElement('div');
            row.className = 'transaction-row fade-in';
            const isIncome = tx.tipo === 'INGRESO';

            row.innerHTML = `
                <div>${tx.fecha}</div>
                <div>${tx.descripcion}</div>
                <div>${tx.categoriaNombre || 'N/A'}</div>
                <div>${tx.beneficiarioNombre || 'N/A'}</div>
                <div class="transaction-monto ${isIncome ? 'income' : 'expense'}" style="text-align:right;">
                    ${isIncome ? '+' : '-'}$${tx.monto.toLocaleString('es-CO')}
                </div>
            `;
            transactionList.appendChild(row);
        });
    }

    transactionForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const payload = {
            workspaceId: parseInt(currentWorkspaceId),
            tipo: document.getElementById('tipo').value,
            categoriaId: parseInt(document.getElementById('categoriaId').value),
            beneficiarioId: parseInt(document.getElementById('beneficiarioId').value),
            fecha: document.getElementById('fecha').value,
            monto: parseFloat(document.getElementById('monto').value),
            descripcion: document.getElementById('descripcion').value,
            cuentaId: parseInt(document.getElementById('cuentaId').value || 1)
        };

        if (isNaN(payload.categoriaId) || isNaN(payload.beneficiarioId)) {
            modalError.textContent = 'Por favor selecciona categoría y beneficiario.';
            return;
        }

        if (!currentWorkspaceId) {
            modalError.textContent = 'No hay un Workspace activo. Intenta recargar la página.';
            return;
        }

        const submitBtn = transactionForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;

        try {
            submitBtn.textContent = 'Registrando...';
            submitBtn.disabled = true;

            await api.post('/api/transactions', payload);
            modal.style.display = 'none';
            transactionForm.reset();
            await loadTransactions();
        } catch (error) {
            console.error('Error al registrar movimiento:', error);
            modalError.textContent = error.message || 'Error al registrar movimiento';
        } finally {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    });

    init();
});
