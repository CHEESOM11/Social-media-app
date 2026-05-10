document.addEventListener('DOMContentLoaded', function() {
    const token = localStorage.getItem('token');

    // Helper function to handle JSON POST requests with optional Auth
    const apiRequest = async (url, data, requireAuth = false) => {
        const headers = { 'Content-Type': 'application/json' };
        if (requireAuth && token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch(url, {
            method: 'POST',
            headers: headers,
            body: JSON.stringify(data)
        });
        return response;
    };

    // --- HANDLE LOGIN ---
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;

            try {
                const response = await apiRequest('/api/auth/login', { email, password });
                const result = await response.json();

                if (response.ok) {
                    localStorage.setItem('token', result.token);
                    window.location.href = '/feed';
                } else {
                    alert(result.message || 'Login failed.');
                }
            } catch (error) {
                console.error('Login error:', error);
            }
        });
    }

    // --- HANDLE REGISTER (SIGNUP) ---
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            const data = {
                username: document.getElementById('username').value,
                email: document.getElementById('email').value,
                password: document.getElementById('password').value,
                // Adding placeholder first/last names as required by your User model
                first_name: 'New', 
                last_name: 'User'
            };

            try {
                const response = await apiRequest('/api/auth/signup', data);
                const result = await response.json();

                if (response.ok) {
                    localStorage.setItem('token', result.token);
                    window.location.href = '/feed';
                } else {
                    alert(result.message || 'Registration failed.');
                }
            } catch (error) {
                console.error('Registration error:', error);
            }
        });
    }

    // --- HANDLE NEW POST ---
    const postForm = document.getElementById('postForm');
    if (postForm) {
        postForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            const content = document.getElementById('content').value;
            
            try {
                // Post expects title and content based on your model
                const response = await apiRequest('/api/posts', { 
                    title: content.substring(0, 20), 
                    content: content 
                }, true);

                if (response.ok) {
                    location.reload();
                } else {
                    alert('Failed to create post. Are you logged in?');
                }
            } catch (error) {
                console.error('Post error:', error);
            }
        });
    }

    // --- HANDLE FOLLOW ---
    const followButtons = document.querySelectorAll('.follow-btn');
    followButtons.forEach(button => {
        button.addEventListener('click', async function() {
            const userId = this.dataset.userId;
            try {
                const response = await apiRequest(`/api/users/follow/${userId}`, {}, true);
                if (response.ok) {
                    this.textContent = 'Following';
                    this.disabled = true;
                } else {
                    alert('Could not follow user.');
                }
            } catch (error) {
                console.error('Follow error:', error);
            }
        });
    });

    // --- HANDLE LOGOUT ---
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('token');
            window.location.href = '/login';
        });
    }
});