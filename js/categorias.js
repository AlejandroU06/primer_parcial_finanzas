document.addEventListener('DOMContentLoaded', () => {
    const categoryList = document.getElementById('categoryList');
    const modal = document.getElementById('categoryModal');
    const openModalBtn = document.getElementById('openModalBtn');
    const closeBtn = document.querySelector('.close');
    const categoryForm = document.getElementById('categoryForm');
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
            if (!currentWorkspaceId) {
                window.location.href = 'workspaces.html';
                return;
            }
        }
        if (activeWorkspaceElem) {
            activeWorkspaceElem.textContent = `Workspace ID: ${currentWorkspaceId}`;
        }
        await loadCategories();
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

    async function loadCategories() {
        try {
            const categories = await api.get(`/api/categorias?workspaceId=${currentWorkspaceId}`);
            renderCategories(categories);
        } catch (error) {
            console.error('Error loading categories:', error);
            categoryList.innerHTML = '<p class="error-msg">Error al cargar categorías.</p>';
        }
    }

    function renderCategories(list) {
        if (!list || list.length === 0) {
            categoryList.innerHTML = '<p style="text-align:center; color:var(--text-muted); grid-column: 1/-1;">No hay categorías creadas.</p>';
            return;
        }

        categoryList.innerHTML = '';
        list.forEach(cat => {
            const card = document.createElement('div');
            card.className = 'glass category-card fade-in';
            const isIncome = cat.tipo === 'INGRESO';

            card.innerHTML = `
                <div class="category-info">
                    <h3>${cat.nombre}</h3>
                    <span class="badge ${isIncome ? 'badge-ingreso' : 'badge-gasto'}">${cat.tipo}</span>
                </div>
                <div class="category-actions">
                    <p style="font-size: 0.8rem; color: var(--text-muted);">ID: ${cat.id}</p>
                </div>
            `;
            categoryList.appendChild(card);
        });
    }

    categoryForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const nombre = document.getElementById('catNombre').value;
        const tipo = document.getElementById('catTipo').value;
        const submitBtn = categoryForm.querySelector('button[type="submit"]');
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
            console.log('Creando categoría con payload:', payload);

            await api.post('/api/categorias', payload);

            modal.style.display = 'none';
            categoryForm.reset();
            await loadCategories();
        } catch (error) {
            console.error('Error al crear categoría:', error);
            modalError.textContent = error.message || 'Error al guardar categoría';
        } finally {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    });

    init();
});
