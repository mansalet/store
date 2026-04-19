// API endpoint - configured for production
const API_BASE_URL = window.location.hostname === 'localhost'
    ? 'http://localhost:3000'
    : 'https://srv-d7ide79f9bms7383gncg.onrender.com';

// ===== ПЕРЕМЕННЫЕ ЭЛЕМЕНТОВ DOM =====
const menuToggle = document.getElementById('menuToggle');
const navMenu = document.getElementById('navMenu');
const contactBtn = document.getElementById('contactBtn');
const contactModal = document.getElementById('contactModal');
const modalClose = document.getElementById('modalClose');
const contactForm = document.getElementById('contactForm');
const modalContactForm = document.getElementById('modalContactForm');

// ===== ФУНКЦИЯ: ПЕРЕКЛЮЧЕНИЕ МОБИЛЬНОГО МЕНЮ =====
menuToggle.addEventListener('click', () => {
    navMenu.classList.toggle('active');
    menuToggle.classList.toggle('active');
});

// Закрытие меню при нажатии на ссылку
const navLinks = document.querySelectorAll('.nav-link');
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        menuToggle.classList.remove('active');
    });
});

// Закрытие меню при клике вне меню
document.addEventListener('click', (e) => {
    if (!e.target.closest('.navbar')) {
        navMenu.classList.remove('active');
        menuToggle.classList.remove('active');
    }
});

// Предотвращение закрытия меню при клике на сам тогл
menuToggle.addEventListener('click', (e) => {
    e.stopPropagation();
});

// ===== ФУНКЦИЯ: МОДАЛЬНОЕ ОКНО КОНТАКТОВ =====
// Открытие модального окна
contactBtn.addEventListener('click', () => {
    contactModal.classList.add('active');
    document.body.style.overflow = 'hidden';
});

// Закрытие модального окна
modalClose.addEventListener('click', () => {
    contactModal.classList.remove('active');
    document.body.style.overflow = 'auto';
});

// Закрытие при клике на фон
contactModal.addEventListener('click', (e) => {
    if (e.target === contactModal) {
        contactModal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
});

// Закрытие по клавише Escape
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && contactModal.classList.contains('active')) {
        contactModal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
});

// ===== ФУНКЦИЯ: ОБРАБОТКА ОТПРАВКИ ФОРМ =====
// Обработка основной формы контактов
contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    handleFormSubmit(contactForm);
});

// Обработка модальной формы контактов
modalContactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    handleFormSubmit(modalContactForm);
    // Закрытие модального окна после отправки
    setTimeout(() => {
        contactModal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }, 500);
});

// Функция обработки отправки формы
async function handleFormSubmit(form) {
    const data = {
        name: form.querySelector('input[type="text"]').value.trim(),
        email: form.querySelector('input[type="email"]').value.trim(),
        phone: form.querySelector('input[type="tel"]').value.trim() || 'Не указан',
        message: form.querySelector('textarea').value.trim()
    };

    console.log('Данные формы (отправка):', data);

    // Basic client-side validation
    if (!data.name || !data.email || !data.message) {
        alert('Пожалуйста, заполните все обязательные поля.');
        return;
    }

    if (data.name.length < 2) {
        alert('Имя должно содержать минимум 2 символа.');
        return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
        alert('Пожалуйста, введите корректный email.');
        return;
    }

    if (data.message.length < 10) {
        alert('Сообщение должно содержать минимум 10 символов.');
        return;
    }

    try {
        const res = await fetch(`${API_BASE_URL}/api/send-message`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        const json = await res.json().catch(() => ({}));

        if (res.ok && json.ok) {
            showSuccessMessage(form);
            form.reset();
        } else {
            console.error('Ошибка отправки заявки:', json);
            const errorMessage = json.details ? json.details.join('\n') : 'Ошибка при отправке заявки. Проверьте консоль.';
            alert(errorMessage);
        }
    } catch (err) {
        console.error('Сетевая ошибка при отправке заявки:', err);
        alert('Сетевая ошибка при отправке заявки. Попробуйте позже.');
    }
}

// Функция для показания сообщения об успехе
function showSuccessMessage(form) {
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;

    // Изменение текста кнопки
    submitBtn.textContent = '✓ Отправлено!';
    submitBtn.style.pointerEvents = 'none';
    submitBtn.style.opacity = '0.7';

    // Восстановление исходного текста через 3 секунды
    setTimeout(() => {
        submitBtn.textContent = originalText;
        submitBtn.style.pointerEvents = 'auto';
        submitBtn.style.opacity = '1';
    }, 3000);

    // Логирование успешной отправки
    console.log('Сообщение успешно отправлено!');
}

// ===== ФУНКЦИЯ: ПЛАВНАЯ ПРОКРУТКА (ДОПОЛНИТЕЛЬНО) =====
// Добавление эффекта плавной прокрутки для всех якорных ссылок
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href !== '#') {
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                // Закрытие мобильного меню если открыто
                if (navMenu.classList.contains('active')) {
                    navMenu.classList.remove('active');
                    menuToggle.classList.remove('active');
                }
                
                // Плавный скролл с учётом высоты навигации
                const navHeight = document.querySelector('.navbar').offsetHeight;
                const targetPosition = target.offsetTop - navHeight - 20;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        }
    });
});

// ===== ФУНКЦИЯ: АНИМАЦИЯ ПРИ ПРОКРУТКЕ (INTERSECTION OBSERVER) =====
// Создание Observer для анимации элементов при появлении в viewport

const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.animation = 'fadeInUp 0.6s ease forwards';
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

// Наблюдение за элементами для анимации
document.querySelectorAll('.service-card, .portfolio-item, .timeline-content').forEach(el => {
    el.style.opacity = '0';
    observer.observe(el);
});

// ===== ФУНКЦИЯ: АКТИВНАЯ НАВИГАЦИЯ ПРИ ПРОКРУТКЕ =====
// Обновление активного пункта меню при прокрутке

window.addEventListener('scroll', () => {
    const sections = document.querySelectorAll('section[id]');
    let currentSection = '';

    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;

        if (pageYOffset >= sectionTop - 200) {
            currentSection = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href').slice(1) === currentSection) {
            link.classList.add('active');
        }
    });
});

// ===== ФУНКЦИЯ: ОПТИМИЗАЦИЯ ДЛЯ МОБИЛЬНЫХ =====
// Обнаружение мобильного устройства
function isMobileDevice() {
    return window.innerWidth <= 768;
}

// Отключение плавной прокрутки для мобильных при необходимости производительности
if (!isMobileDevice()) {
    // Дополнительные оптимизации для десктопа
    document.documentElement.style.scrollBehavior = 'smooth';
}

// Обработка изменения размера окна
let resizeTimer;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        // Закрытие меню при переходе на десктоп
        if (window.innerWidth > 768 && navMenu.classList.contains('active')) {
            navMenu.classList.remove('active');
            menuToggle.classList.remove('active');
        }
    }, 250);
});

// ===== ИНИЦИАЛИЗАЦИЯ =====
console.log('Leadnova - Скрипты загружены успешно!');
