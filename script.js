const slides = document.querySelectorAll('.slide');
const prevBtn = document.querySelector('.arrow--prev');
const nextBtn = document.querySelector('.arrow--next');
let current = 0;

// слайдер есть только на странице 2, на остальных страницах скрипт ничего не делает
if (slides.length && prevBtn && nextBtn) {
    function showSlide(index) {
        slides[current].classList.remove('active');
        current = (index + slides.length) % slides.length; // по кругу
        slides[current].classList.add('active');
    }

    prevBtn.addEventListener('click', () => showSlide(current - 1));
    nextBtn.addEventListener('click', () => showSlide(current + 1));

    // стрелки на клавиатуре
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') showSlide(current - 1);
        if (e.key === 'ArrowRight') showSlide(current + 1);
    });
}

// ===== работа с localStorage (с защитой от ошибок) =====
function storageGet(key, fallback) {
    try {
        const value = localStorage.getItem(key);
        return value ? JSON.parse(value) : fallback;
    } catch (err) {
        return fallback;
    }
}

function storageSet(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch (err) {
        return false;
    }
}

// ===== Страница 1: «Факт дня» =====
const factText = document.querySelector('#fact-text');
const factBtn = document.querySelector('#fact-btn');

if (factText && factBtn) {
    const facts = [
        'В 1633 году в Водовзводной башне Московского Кремля установили подъёмную машину Кристофера Галловея: воду из колодца поднимали в бак, а машину вращали лошади.',
        'Кремлёвский водопровод 1633 года давал около 4 тысяч вёдер воды в сутки (примерно 50 кубометров) и проработал около ста лет.',
        'Указ о строительстве первого водопровода в Москве Екатерина II подписала в 1779 году, а работы закончили осенью 1804 года.',
        'Мытищинский водопровод строили 25 лет силами армии: на стройку ежедневно отправляли по 400 солдат.',
        'Бум строительства водонапорных башен в России связан с железными дорогами: паровозам нужна была вода.',
        'Томская «башня Лунева» построена около 1895 года, её высота около 23 метров, а в начале 1980-х она получила статус памятника культуры регионального значения.',
        'Водонапорную башню в селе Червишево под Тюменью построили в 1950-х из местного кирпича, а сейчас в ней действует обсерватория.'
    ];
    let lastFact = -1;

    function showFact() {
        let index;
        do {
            index = Math.floor(Math.random() * facts.length);
        } while (index === lastFact && facts.length > 1);
        lastFact = index;

        factText.textContent = facts[index];
        // перезапуск анимации появления
        factText.classList.remove('fade');
        void factText.offsetWidth;
        factText.classList.add('fade');
    }

    showFact();
    factBtn.addEventListener('click', showFact);
}

// ===== Страница 1: «Запомнить визит» (localStorage) =====
const visitBtn = document.querySelector('#visit-btn');
const visitInfo = document.querySelector('#visit-info');

if (visitBtn && visitInfo) {
    function renderVisit() {
        const visit = storageGet('visit', null);
        visitInfo.textContent = visit
            ? 'Ваш визит сохранён: ' + visit
            : 'Визит пока не сохранён.';
    }

    renderVisit();
    visitBtn.addEventListener('click', () => {
        storageSet('visit', new Date().toLocaleString('ru-RU'));
        renderVisit();
    });
}

// ===== Страница 3: обратная связь =====
const feedbackForm = document.querySelector('#feedback-form');

if (feedbackForm) {
    const nameInput = document.querySelector('#fb-name');
    const emailInput = document.querySelector('#fb-email');
    const messageInput = document.querySelector('#fb-message');
    const ratingBox = document.querySelector('#rating');
    const statusBox = document.querySelector('#form-status');
    const reviewsList = document.querySelector('#reviews-list');

    let rating = 0;
    const starButtons = [];

    // звёзды рейтинга создаём через DOM
    for (let i = 1; i <= 5; i++) {
        const star = document.createElement('button');
        star.type = 'button';
        star.className = 'star';
        star.textContent = '★';
        star.setAttribute('aria-label', 'Оценка ' + i + ' из 5');
        star.addEventListener('click', () => {
            rating = i;
            paintStars();
            setError('rating', null, '');
        });
        ratingBox.appendChild(star);
        starButtons.push(star);
    }

    function paintStars() {
        starButtons.forEach((star, idx) => {
            star.classList.toggle('on', idx < rating);
        });
    }

    // показать или убрать сообщение об ошибке
    function setError(id, input, message) {
        const errorBox = document.querySelector('#err-' + id);
        if (errorBox) errorBox.textContent = message;
        if (input) input.classList.toggle('invalid', Boolean(message));
    }

    function validate() {
        let ok = true;

        if (nameInput.value.trim().length < 2) {
            setError('fb-name', nameInput, 'Введите имя (минимум 2 символа)');
            ok = false;
        } else {
            setError('fb-name', nameInput, '');
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(emailInput.value.trim())) {
            setError('fb-email', emailInput, 'Введите корректный email');
            ok = false;
        } else {
            setError('fb-email', emailInput, '');
        }

        if (messageInput.value.trim().length < 10) {
            setError('fb-message', messageInput, 'Сообщение должно быть не короче 10 символов');
            ok = false;
        } else {
            setError('fb-message', messageInput, '');
        }

        if (rating === 0) {
            setError('rating', null, 'Поставьте оценку');
            ok = false;
        }

        return ok;
    }

    // отрисовка сохранённых отзывов
    function renderReviews() {
        const reviews = storageGet('reviews', []);
        reviewsList.replaceChildren();

        if (!reviews.length) {
            const empty = document.createElement('li');
            empty.className = 'review review--empty';
            empty.textContent = 'Пока нет отзывов.';
            reviewsList.appendChild(empty);
            return;
        }

        reviews.forEach((review, index) => {
            const item = document.createElement('li');
            item.className = 'review';

            const head = document.createElement('div');
            head.className = 'review__head';

            const author = document.createElement('strong');
            author.textContent = review.name;

            const stars = document.createElement('span');
            stars.className = 'review__stars';
            stars.textContent = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);

            head.append(author, stars);

            const text = document.createElement('p');
            text.textContent = review.message;

            const footer = document.createElement('div');
            footer.className = 'review__foot';

            const date = document.createElement('small');
            date.textContent = review.date;

            const remove = document.createElement('button');
            remove.type = 'button';
            remove.className = 'review__delete';
            remove.textContent = 'Удалить';
            remove.addEventListener('click', () => {
                const list = storageGet('reviews', []);
                list.splice(index, 1);
                storageSet('reviews', list);
                renderReviews();
            });

            footer.append(date, remove);
            item.append(head, text, footer);
            reviewsList.appendChild(item);
        });
    }

    feedbackForm.addEventListener('submit', (e) => {
        e.preventDefault();
        statusBox.textContent = '';
        statusBox.classList.remove('ok');

        if (!validate()) {
            statusBox.textContent = 'Проверьте поля формы.';
            return;
        }

        const reviews = storageGet('reviews', []);
        reviews.unshift({
            name: nameInput.value.trim(),
            message: messageInput.value.trim(),
            rating: rating,
            date: new Date().toLocaleString('ru-RU')
        });
        storageSet('reviews', reviews);

        feedbackForm.reset();
        rating = 0;
        paintStars();
        renderReviews();

        statusBox.classList.add('ok');
        statusBox.textContent = 'Спасибо! Сообщение сохранено.';
    });

    renderReviews();
}

// ===== Мобильное меню (бургер) =====
const hamburger = document.querySelector('.hamburger');
const menuList = document.querySelector('.menu-list');

if (hamburger && menuList) {
    const setMenu = (open) => {
        menuList.classList.toggle('active', open);
        hamburger.classList.toggle('active', open);
        hamburger.setAttribute('aria-expanded', String(open));
        hamburger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    };

    hamburger.addEventListener('click', () => {
        setMenu(!menuList.classList.contains('active'));
    });

    // закрыть по клику вне меню
    document.addEventListener('click', (e) => {
        if (!menuList.contains(e.target) && !hamburger.contains(e.target)) {
            setMenu(false);
        }
    });

    // закрыть по Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') setMenu(false);
    });

    // при переходе на широкий экран меню сбрасывается
    window.addEventListener('resize', () => {
        if (window.innerWidth > 768) setMenu(false);
    });
}

// ===== Управление аудио и видео: пауза и перемотка на 10 секунд =====
document.querySelectorAll('.media-controls').forEach((box) => {
    const media = document.getElementById(box.dataset.for);
    const toggleBtn = box.querySelector('[data-action="toggle"]');
    if (!media || !toggleBtn) return;

    const updateToggle = () => {
        toggleBtn.textContent = media.paused ? 'Воспроизвести' : 'Пауза';
    };

    box.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;

        const action = btn.dataset.action;
        if (action === 'toggle') {
            if (media.paused) {
                media.play().catch(() => {});
            } else {
                media.pause();
            }
        } else if (action === 'back') {
            media.currentTime = Math.max(0, media.currentTime - 10);
        } else if (action === 'forward') {
            const end = Number.isFinite(media.duration) ? media.duration : Infinity;
            media.currentTime = Math.min(end, media.currentTime + 10);
        }
    });

    // кнопка следит и за стандартным плеером
    media.addEventListener('play', updateToggle);
    media.addEventListener('pause', updateToggle);
    media.addEventListener('ended', updateToggle);
    updateToggle();
});
