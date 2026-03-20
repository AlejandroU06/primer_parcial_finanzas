document.addEventListener('DOMContentLoaded', () => {
    const beneficiaryList = document.getElementById('beneficiaryList');
    const modal = document.getElementById('beneficiaryModal');
    const openModalBtn = document.getElementById('openModalBtn');
    const closeBtn = document.querySelector('.close');
    const beneficiaryForm = document.getElementById('beneficiaryForm');
    const modalError = document.getElementById('modalError');
    const activeWorkspaceElem = document.getElementById('activeWorkspace');

    let currentWorkspaceId;

    async function init() {
        if (!auth.isAuthenticated()) {
            window.location.href = 'login.html';
            return;
        }

        currentWorkspaceId = workspace.getActiveId();
        if (!currentWorkspaceId) {
            currentWorkspaceId = await workspace.autoSelect();
            if (!currentWorkspaceId) { // If autoSelect also fails to provide a workspaceId
                window.location.href = 'workspaces.html';
                return;
            }
        }
        if (activeWorkspaceElem) {
            activeWorkspaceElem.textContent = `Workspace ID: ${currentWorkspaceId}`;
        }
        await loadBeneficiaries();
    }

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

    async function loadBeneficiaries() {
        try {
            const beneficiaries = await api.get(`/api/beneficiarios?workspaceId=${currentWorkspaceId}`);
            renderBeneficiaries(beneficiaries);
        } catch (error) {
            console.error('Error loading beneficiaries:', error);
            beneficiaryList.innerHTML = '<p class="error-msg">Error al cargar beneficiarios.</p>';
        }
    }

    function renderBeneficiaries(list) {
        if (!list || list.length === 0) {
            beneficiaryList.innerHTML = '<p style="text-align:center; color:var(--text-muted); grid-column: 1/-1;">No hay beneficiarios creados.</p>';
            return;
        }

        beneficiaryList.innerHTML = '';
        list.forEach(ben => {
            const card = document.createElement('div');
            card.className = 'glass beneficiary-card fade-in';

            card.innerHTML = `
                <div class="beneficiary-info">
                    <h3>${ben.nombre}</h3>
                    <p>${ben.tipo || 'Sin tipo'}</p>
                </div>
                <div class="beneficiary-actions">
                    <p style="font-size: 0.8rem; color: var(--text-muted);">ID: ${ben.id}</p>
                </div>
            `;
            beneficiaryList.appendChild(card);
        });
    }

    beneficiaryForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const nombre = document.getElementById('benNombre').value;
        const tipo = document.getElementById('benTipo').value;

        const submitBtn = beneficiaryForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;

        if (!currentWorkspaceId) {
            modalError.textContent = 'No hay un Workspace activo. Intenta recargar la página.';
            return;
        }

        try {
            submitBtn.textContent = 'Guardando...';
            submitBtn.disabled = true;

            const payload = {
                workspaceId: parseInt(currentWorkspaceId),
                nombre,
                tipo
            };

            await api.post('/api/beneficiarios', payload);

            modal.style.display = 'none';
            beneficiaryForm.reset();
            await loadBeneficiaries();
        } catch (error) {
            console.error('Error al crear beneficiario:', error);
            modalError.textContent = error.message || 'Error al guardar beneficiario';
        } finally {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    });

    init();
});
