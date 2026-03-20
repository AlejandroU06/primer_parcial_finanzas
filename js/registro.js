document.addEventListener('DOMContentLoaded', () => {
    const registerForm = document.getElementById('registerForm');
    const errorMessage = document.getElementById('errorMessage');

    if (auth.isAuthenticated()) {
        window.location.href = 'dashboard.html';
        return;
    }

    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const nombre = document.getElementById('nombre').value;
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        // Reset Error
        errorMessage.textContent = '';
        const submitBtn = registerForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;

        try {
            submitBtn.textContent = 'Creando cuenta...';
            submitBtn.disabled = true;

            await auth.register({ nombre, email, password });

            // On success, redirect to login
            alert('Cuenta creada exitosamente. Por favor, inicia sesión.');
            window.location.href = 'login.html';
        } catch (error) {
            errorMessage.textContent = error.message || 'Error al registrarse';
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    });
});
