// --- УПРАВЛЕНИЕ ИНТЕРФЕЙСОМ ---
onAuthStateChanged(auth, (user) => {
    const authContainer = document.getElementById('authContainer');
        const appContainer = document.getElementById('appContainer');
            const logoutBtn = document.getElementById('logoutBtn');

                if (user) {
                        currentUser = user;
                                // Показываем приложение, скрываем вход
                                        authContainer.classList.add('hidden');
                                                appContainer.classList.remove('hidden');
                                                        logoutBtn.classList.remove('hidden');
                                                                
                                                                        loadHistory();
                                                                            } else {
                                                                                    currentUser = null;
                                                                                            // Показываем вход, скрываем приложение
                                                                                                    authContainer.classList.remove('hidden');
                                                                                                            appContainer.classList.add('hidden');
                                                                                                                    logoutBtn.classList.add('hidden');
                                                                                                                        }
                                                                                                                        });