// ... (Импорты и конфиг Firebase остаются теми же, что и в прошлом ответе) ...
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.12.0/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, RecaptchaVerifier, signInWithPhoneNumber, onAuthStateChanged, signOut, updateProfile } from "https://www.gstatic.com/firebasejs/12.12.0/firebase-auth.js";
import { getFirestore, collection, addDoc, query, where, orderBy, onSnapshot, serverTimestamp } from "https://www.gstatic.com/firebasejs/12.12.0/firebase-firestore.js";
import { getStorage, ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/12.12.0/firebase-storage.js";

const firebaseConfig = {
    apiKey: "AIzaSyC3wTlPRaAwufQkrlKJW15RV4CszAOqTos",
        authDomain: "qr-link-6c8bd.firebaseapp.com",
            projectId: "qr-link-6c8bd",
                storageBucket: "qr-link-6c8bd.firebasestorage.app",
                    messagingSenderId: "1003101185630",
                        appId: "1:1003101185630:web:d8f5a364241ea32a6c76cf"
                        };

                        const app = initializeApp(firebaseConfig);
                        const auth = getAuth(app);
                        const db = getFirestore(app);
                        const storage = getStorage(app);

                        let currentUser = null;
                        let confirmationResult = null;

                        // --- УПРАВЛЕНИЕ ТЕМАМИ ---
                        window.toggleTheme = () => {
                            const body = document.body;
                                const icon = document.getElementById('themeIcon');
                                    
                                        if (body.classList.contains('light-theme')) {
                                                body.classList.remove('light-theme');
                                                        body.classList.add('dark-theme');
                                                                icon.classList.remove('fa-moon');
                                                                        icon.classList.add('fa-sun');
                                                                                localStorage.setItem('theme', 'dark');
                                                                                    } else {
                                                                                            body.classList.remove('dark-theme');
                                                                                                    body.classList.add('light-theme');
                                                                                                            icon.classList.remove('fa-sun');
                                                                                                                    icon.classList.add('fa-moon');
                                                                                                                            localStorage.setItem('theme', 'light');
                                                                                                                                }
                                                                                                                                };

                                                                                                                                // Проверка сохраненной темы при загрузке
                                                                                                                                if (localStorage.getItem('theme') === 'dark') {
                                                                                                                                    window.toggleTheme(); // Переключаем в темную, если сохранено
                                                                                                                                    }

                                                                                                                                    // --- НАВИГАЦИЯ ---
                                                                                                                                    window.navigateTo = (screenName) => {
                                                                                                                                        document.querySelectorAll('.screen').forEach(el => el.classList.remove('active'));
                                                                                                                                            document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));

                                                                                                                                                document.getElementById(`screen-${screenName}`).classList.add('active');
                                                                                                                                                    
                                                                                                                                                        // Подсветка активной иконки
                                                                                                                                                            const tabs = ['home', 'account', 'login', 'info'];
                                                                                                                                                                const index = tabs.indexOf(screenName);
                                                                                                                                                                    if(index !== -1) {
                                                                                                                                                                            document.querySelectorAll('.nav-item')[index].classList.add('active');
                                                                                                                                                                                }

                                                                                                                                                                                    // Логика экрана аккаунта
                                                                                                                                                                                        if (screenName === 'account') {
                                                                                                                                                                                                if (!currentUser) {
                                                                                                                                                                                                            document.getElementById('authPrompt').classList.remove('hidden');
                                                                                                                                                                                                                        document.getElementById('profileSettings').classList.add('hidden');
                                                                                                                                                                                                                                } else {
                                                                                                                                                                                                                                            document.getElementById('authPrompt').classList.add('hidden');
                                                                                                                                                                                                                                                        document.getElementById('profileSettings').classList.remove('hidden');
                                                                                                                                                                                                                                                                    loadProfileData();
                                                                                                                                                                                                                                                                            }
                                                                                                                                                                                                                                                                                }
                                                                                                                                                                                                                                                                                };

                                                                                                                                                                                                                                                                                // --- ОСТАЛЬНАЯ ЛОГИКА FIREBASE (Auth, Phone, QR) ---
                                                                                                                                                                                                                                                                                // ... (Вставь сюда весь остальной код из предыдущего ответа: handleEmailAuth, sendPhoneCode, generateQR и т.д.) ...

                                                                                                                                                                                                                                                                                // Копируй функции: handleEmailAuth, signInWithGoogle, toggleLoginMethod, sendPhoneCode, verifyPhoneCode, loadProfileData, uploadAvatar, logout, generateQR, и логику истории из прошлого скрипта.
                                                                                                                                                                                                                                                                                // Они работают без изменений, просто убедись, что они есть в файле.

                                                                                                                                                                                                                                                                                // Старт
                                                                                                                                                                                                                                                                                navigateTo('home');