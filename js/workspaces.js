document.addEventListener('DOMContentLoaded', () => {
    const workspaceList = document.getElementById('workspaceList');
    const errorMessage = document.getElementById('errorMessage');

    if (!auth.isAuthenticated()) {
        window.location.href = 'login.html';
        return;
    }

    async function loadWorkspaces() {
        try {
            const spaces = await workspace.list();

            workspaceList.innerHTML = '';

            if (spaces.length === 0) {
                workspaceList.innerHTML = `
                    <div class="glass workspace-card fade-in" style="grid-column: 1/-1; text-align: center;">
                        <h3>No tienes workspaces todavía</h3>
                        <p>Contacta con el administrador para que te asigne uno.</p>
                    </div>
                `;
                return;
            }

            spaces.forEach(space => {
                const card = document.createElement('div');
                card.className = 'glass workspace-card fade-in';
                card.innerHTML = `
                    <h3>${space.nombre || 'Workspace sin nombre'}</h3>
                    <p>ID: ${space.id}</p>
                    <div class="badge">Activo</div>
                `;

                card.onclick = () => selectWorkspace(space.id);
                workspaceList.appendChild(card);
            });

        } catch (error) {
            console.error('Error loading workspaces:', error);
            errorMessage.innerHTML = `
                <p>No se pudieron cargar los espacios de trabajo desde la API.</p>
                <div style="margin-top:20px;">
                    <p style="font-size:0.9rem; margin-bottom:10px;">¿Deseas usar un ID de prueba para continuar?</p>
                    <div style="display:flex; gap:10px; justify-content:center;">
                        <input type="number" id="manualWorkspaceId" placeholder="ID (ej: 1)" style="padding:10px; width:100px; border-radius:8px; border:1px solid var(--glass-border);">
                        <button onclick="selectManualWorkspace()" class="btn btn-primary">Continuar</button>
                    </div>
                </div>
            `;
            workspaceList.innerHTML = '';
        }
    }

    window.selectManualWorkspace = () => {
        const id = document.getElementById('manualWorkspaceId').value || 1;
        selectWorkspace(id);
    };

    async function selectWorkspace(id) {
        try {
            // Intentar seleccionar en la API, pero proceder aunque falle (solicitado: desactivar restricciones)
            await workspace.select(id).catch(err => console.warn('Error al seleccionar en API, procediendo igual:', err));
            localStorage.setItem('workspaceId', id);
            localStorage.setItem('workspaceName', 'Workspace #' + id);
            window.location.href = 'dashboard.html';
        } catch (error) {
            // Fallback total
            localStorage.setItem('workspaceId', id);
            window.location.href = 'dashboard.html';
        }
    }

    loadWorkspaces();
});
