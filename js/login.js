document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const errorMessage = document.getElementById('errorMessage');

    if (auth.isAuthenticated()) {
        window.location.href = 'dashboard.html';
        return;
    }

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        // Reset Error
        errorMessage.textContent = '';
        const submitBtn = loginForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;

        try {
            submitBtn.textContent = 'Iniciando...';
            submitBtn.disabled = true;

            await auth.login(email, password);

            // On success, redirect to dashboard or workspace selection
            window.location.href = 'index.html';
        } catch (error) {
            errorMessage.textContent = error.message || 'Error al iniciar sesión';
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    });
});
