// Импорт необходимых функций из Firebase SDK (версия 12.12.0)
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.12.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/12.12.0/firebase-auth.js";
import { getFirestore, collection, addDoc, query, where, orderBy, onSnapshot, serverTimestamp } from "https://www.gstatic.com/firebasejs/12.12.0/firebase-firestore.js";

// --- КОНФИГУРАЦИЯ FIREBASE ---
const firebaseConfig = {
        apiKey: "AIzaSyC3wTlPRaAwufQkrlKJW15RV4CszAOqTos",
            authDomain: "qr-link-6c8bd.firebaseapp.com",
                projectId: "qr-link-6c8bd",
                    storageBucket: "qr-link-6c8bd.firebasestorage.app",
                        messagingSenderId: "1003101185630",
                            appId: "1:1003101185630:web:d8f5a364241ea32a6c76cf",
                                measurementId: "G-4XQP6YB6QC"
};

// Инициализация Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

let currentUser = null;

// --- СЛУШАТЕЛЬ СОСТОЯНИЯ АВТОРИЗАЦИИ ---
// Этот код срабатывает при загрузке страницы и при входе/выходе
onAuthStateChanged(auth, (user) => {
        if (user) {
                    // Пользователь вошел
                            currentUser = user;
                                    
                                            // Скрываем форму входа, показываем приложение
                                                    document.getElementById('authContainer').classList.add('hidden');
                                                            document.getElementById('generatorContainer').classList.remove('hidden');
                                                                    document.getElementById('historyContainer').classList.remove('hidden');
                                                                            document.getElementById('userBlock').classList.remove('hidden');
                                                                                    
                                                                                            // Отображаем имя пользователя (часть email до @)
                                                                                                    document.getElementById('userNameDisplay').textContent = user.email.split('@')[0];
                                                                                                            
                                                                                                                    // Запускаем загрузку истории
                                                                                                                            loadHistory();
        } else {
                    // Пользователь не вошел
                            currentUser = null;
                                    
                                            // Показываем форму входа, скрываем приложение
                                                    document.getElementById('authContainer').classList.remove('hidden');
                                                            document.getElementById('generatorContainer').classList.add('hidden');
                                                                    document.getElementById('historyContainer').classList.add('hidden');
                                                                            document.getElementById('userBlock').classList.add('hidden');
        }
});

// --- ФУНКЦИИ АВТОРИЗАЦИИ (Вход / Регистрация) ---
window.handleAuth = async (type) => {
        const emailInput = document.getElementById('email');
            const passwordInput = document.getElementById('password');
                const errorMsg = document.getElementById('authError');
                    
                        const email = emailInput.value.trim();
                            const password = passwordInput.value;

                                if (!email || !password) {
                                            errorMsg.textContent = "Пожалуйста, заполните все поля";
                                                    return;
                                }

                                    try {
                                                if (type === 'register') {
                                                                // Регистрация нового пользователя
                                                                            await createUserWithEmailAndPassword(auth, email, password);
                                                                                        errorMsg.textContent = "";
                                                                                                    alert("Регистрация успешна! Вы автоматически вошли.");
                                                } else {
                                                                // Вход существующего пользователя
                                                                            await signInWithEmailAndPassword(auth, email, password);
                                                                                        errorMsg.textContent = "";
                                                }
                                                        // Очистка полей после успеха
                                                                emailInput.value = '';
                                                                        passwordInput.value = '';
                                    } catch (error) {
                                                console.error(error);
                                                        let message = error.message;
                                                                // Делаем сообщения об ошибках понятными
                                                                        if (message.includes("auth/email-already-in-use")) message = "Этот email уже занят.";
                                                                                else if (message.includes("auth/invalid-email")) message = "Некорректный формат email.";
                                                                                        else if (message.includes("auth/wrong-password") || message.includes("auth/invalid-credential")) message = "Неверный пароль или email.";
                                                                                                else if (message.includes("auth/weak-password")) message = "Пароль должен быть не менее 6 символов.";
                                                                                                        
                                                                                                                errorMsg.textContent = message;
                                    }
};

// --- ФУНКЦИЯ ВЫХОДА ---
window.logout = () => {
        signOut(auth).then(() => {
                    window.location.reload(); // Перезагружаем страницу для сброса состояния
        });
};

// --- ГЕНЕРАЦИЯ QR КОДА ---
window.generateQR = async () => {
        const urlInput = document.getElementById('urlInput');
            const url = urlInput.value.trim();
                
                    if (!url) {
                                alert("Введите ссылку!");
                                        return;
                    }
                        
                            if (!currentUser) {
                                        alert("Сначала войдите в аккаунт");
                                                return;
                            }

                                // 1. Генерируем ссылку на картинку QR через публичный API
                                    const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(url)}`;
                                        
                                            // Обновляем UI
                                                document.getElementById('qrImage').src = qrApiUrl;
                                                    document.getElementById('downloadLink').href = qrApiUrl;
                                                        document.getElementById('qrResult').classList.remove('hidden');

                                                            // 2. Сохраняем ссылку в историю Firestore
                                                                try {
                                                                            await addDoc(collection(db, "qr_history"), {
                                                                                            uid: currentUser.uid,      // ID пользователя, чтобы знать, чья это история
                                                                                                        url: url,                  // Сама ссылка
                                                                                                                    createdAt: serverTimestamp() // Время создания
                                                                            });
                                                                                    // Очищаем поле ввода после успешного сохранения
                                                                                            urlInput.value = ''; 
                                                                } catch (e) {
                                                                            console.error("Ошибка при сохранении в историю:", e);
                                                                                    alert("Ошибка сохранения в историю. Проверьте консоль (F12).");
                                                                }
};

// --- ЗАГРУЗКА ИСТОРИИ (Real-time) ---
function loadHistory() {
        // Создаем запрос: найти все записи текущего пользователя, отсортировать по времени (новые сверху)
            const q = query(
                        collection(db, "qr_history"), 
                                where("uid", "==", currentUser.uid), 
                                        orderBy("createdAt", "desc")
            );

                // onSnapshot слушает изменения в базе данных в реальном времени
                    onSnapshot(q, (snapshot) => {
                                const list = document.getElementById('historyList');
                                        list.innerHTML = ''; // Очищаем список перед обновлением
                                                
                                                        if (snapshot.empty) {
                                                                        list.innerHTML = '<li class="text-gray-400 text-center text-sm py-4">История пуста</li>';
                                                                                    return;
                                                        }

                                                                snapshot.forEach((doc) => {
                                                                                const data = doc.data();
                                                                                            // Форматируем дату
                                                                                                        const dateObj = data.createdAt ? new Date(data.createdAt.seconds * 1000) : new Date();
                                                                                                                    const dateStr = dateObj.toLocaleString('ru-RU', { 
                                                                                                                                        day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' 
                                                                                                                    });
                                                                                                                                
                                                                                                                                            // Создаем элемент списка
                                                                                                                                                        const li = document.createElement('li');
                                                                                                                                                                    li.className = "p-3 bg-gray-50 rounded-lg border border-gray-200 flex justify-between items-center hover:bg-blue-50 transition";
                                                                                                                                                                                
                                                                                                                                                                                            li.innerHTML = `
                                                                                                                                                                                                            <div class="flex flex-col overflow-hidden mr-2">
                                                                                                                                                                                                                                <span class="text-sm font-medium text-gray-800 truncate w-40 sm:w-48" title="${data.url}">${data.url}</span>
                                                                                                                                                                                                                                                    <span class="text-xs text-gray-400">${dateStr}</span>
                                                                                                                                                                                                                                                                    </div>
                                                                                                                                                                                                                                                                                    <a href="${data.url}" target="_blank" class="px-3 py-1 bg-white border border-gray-300 rounded text-xs font-semibold text-blue-600 hover:bg-blue-600 hover:text-white transition shrink-0">Открыть</a>
                                                                                                                                                                                                                                                                                                `;
                                                                                                                                                                                                                                                                                                            list.appendChild(li);
                                                                });
                    }, (error) => {
                                console.error("Ошибка получения истории:", error);
                                        document.getElementById('historyList').innerHTML = `<li class="text-red-500 text-center text-sm">Ошибка доступа к БД</li>`;
                    });
}
                    }
                                                                                                                    })
                                                                })
                                                        }
                    })
            )
}
                                                                }
                                                                            })
                                                                }
                            }
                    }
}
        })
}
                                    }
                                                }
                                                }
                                    }
                                }
}
        }
        }
})
}