// js/auth.js
document.addEventListener('DOMContentLoaded', () => {
    if (localStorage.getItem('clipdrop_token') && (window.location.pathname.endsWith('index.html') || window.location.pathname.endsWith('/'))) {
        window.location.href = 'dashboard.html';
    }

    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const showRegisterLink = document.getElementById('show-register');
    const showLoginLink = document.getElementById('show-login');

    showRegisterLink.addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById('login-form-container').style.display = 'none';
        document.getElementById('register-form-container').style.display = 'block';
    });
    
    showLoginLink.addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById('register-form-container').style.display = 'none';
        document.getElementById('login-form-container').style.display = 'block';
    });

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
                const data = await api.request('/api/login', 'POST', {
                    email: document.getElementById('login-email').value,
                    password: document.getElementById('login-password').value,
                });
                localStorage.setItem('clipdrop_token', data.token);
                window.location.href = 'dashboard.html';
            } catch (error) {
                alert(`Login failed: ${error.message}`);
            }
        });
    }

    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
             try {
                await api.request('/api/register', 'POST', {
                    email: document.getElementById('register-email').value,
                    password: document.getElementById('register-password').value,
                });
                alert('Registration successful! Please login.');
                showLoginLink.click();
            } catch (error) {
                alert(`Registration failed: ${error.message}`);
            }
        });
    }
});