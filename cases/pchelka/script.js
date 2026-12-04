// --- Мобильное меню ---
const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector("#main-nav");

const closeMenu = () => {
  menuToggle?.setAttribute("aria-expanded", "false");
  menuToggle?.setAttribute("aria-label", "Открыть меню");
  mainNav?.classList.remove("is-open");
  document.body.classList.remove("menu-open");
};

menuToggle?.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  menuToggle.setAttribute(
    "aria-label",
    isOpen ? "Открыть меню" : "Закрыть меню",
  );
  mainNav.classList.toggle("is-open", !isOpen);
  document.body.classList.toggle("menu-open", !isOpen);
});

mainNav?.addEventListener("click", (event) => {
  if (event.target.closest("a")) closeMenu();
});

// --- Плавное появление блоков при скролле ---
const reveals = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 },
  );
  reveals.forEach((element, index) => {
    element.style.transitionDelay = `${Math.min(index % 4, 3) * 70}ms`;
    observer.observe(element);
  });
} else {
  reveals.forEach((element) => element.classList.add("is-visible"));
}

// --- Живой счётчик разделов (01 / 05) ---
const sections = document.querySelectorAll("[data-section]");
const currentSectionNum = document.querySelector("#current-section-num");

if ("IntersectionObserver" in window && sections.length && currentSectionNum) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          currentSectionNum.textContent = entry.target.dataset.section;
        }
      });
    },
    { threshold: 0.45 },
  );
  sections.forEach((sec) => sectionObserver.observe(sec));
}

// --- Лайтбокс для галереи работ ---
const lightbox = document.querySelector("#lightbox");
const lightboxImg = document.querySelector("#lightbox-img");
const lightboxTitle = document.querySelector("#lightbox-title");
const lightboxDesc = document.querySelector("#lightbox-desc");
const lightboxBookBtn = document.querySelector("#lightbox-book-btn");
let activeWorkTitle = "";

const openLightbox = (card) => {
  const img = card.querySelector("img");
  activeWorkTitle = card.dataset.title || "Образ из портфолио";
  lightboxImg.src = img.src;
  lightboxImg.alt = img.alt;
  lightboxTitle.textContent = activeWorkTitle;
  lightboxDesc.textContent = card.dataset.desc || "";
  lightbox.classList.add("is-open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
};

const closeLightbox = () => {
  lightbox?.classList.remove("is-open");
  lightbox?.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
};

document.querySelectorAll(".gallery-card").forEach((card) => {
  card.addEventListener("click", () => openLightbox(card));
});

document.querySelectorAll("[data-lightbox-close]").forEach((el) => {
  el.addEventListener("click", closeLightbox);
});

lightboxBookBtn?.addEventListener("click", () => {
  closeLightbox();
  openChatWithService(`Хочу образ: «${activeWorkTitle}»`);
});

// --- Чат-помощник салона ---
const chatToggle = document.querySelector(".chat-toggle");
const chatPanel = document.querySelector(".chat-panel");
const chatClose = document.querySelector(".chat-close");
const chatForm = document.querySelector("#chat-form");
const chatInput = document.querySelector("#chat-input");
const chatMessages = document.querySelector("#chat-messages");
const honeypot = document.querySelector("#chat-honeypot");

let chatState = "home";
let booking = {};
let lastSubmitTime = 0;
const SUBMIT_COOLDOWN_MS = 1200;

const openChat = () => {
  chatPanel.classList.add("is-open");
  chatPanel.setAttribute("aria-hidden", "false");
  chatToggle.setAttribute("aria-expanded", "true");
  chatToggle.setAttribute("aria-label", "Закрыть чат с помощником");
  setTimeout(() => chatInput?.focus(), 220);
};

const closeChat = () => {
  chatPanel?.classList.remove("is-open");
  chatPanel?.setAttribute("aria-hidden", "true");
  chatToggle?.setAttribute("aria-expanded", "false");
  chatToggle?.setAttribute("aria-label", "Открыть чат с помощником");
};

chatToggle?.addEventListener("click", () => {
  chatPanel.classList.contains("is-open") ? closeChat() : openChat();
});
chatClose?.addEventListener("click", closeChat);

const addChatMessage = (text, type = "bot") => {
  const message = document.createElement("div");
  message.className = `chat-message ${type === "user" ? "user-message" : "bot-message"}`;
  const paragraph = document.createElement("p");
  paragraph.textContent = text;
  message.appendChild(paragraph);
  chatMessages.appendChild(message);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return message;
};

const botReply = (text, callback) => {
  const typing = addChatMessage("Печатает...", "bot");
  typing.classList.add("typing-indicator");
  setTimeout(() => {
    typing.remove();
    addChatMessage(text, "bot");
    if (callback) callback();
  }, 450);
};

const addBookingConfirmation = () => {
  const message = document.createElement("div");
  message.className = "chat-message bot-message chat-confirmation";
  message.innerHTML = `
    <p class="chat-confirmation-title">Заявка принята (Демо)</p>
    <dl>
      <div><dt>Услуга</dt><dd></dd></div>
      <div><dt>День и время</dt><dd></dd></div>
      <div><dt>Телефон</dt><dd></dd></div>
    </dl>
    <p class="chat-confirmation-note">Так клиент получает подтверждение записи за 15 секунд без звонка администратору.</p>`;
  const details = message.querySelectorAll("dd");
  details[0].textContent = booking.service;
  details[1].textContent = booking.datetime;
  details[2].textContent = booking.phone;
  chatMessages.appendChild(message);
  chatMessages.scrollTop = chatMessages.scrollHeight;
};

const setChatOptions = (options) => {
  document.querySelector("#chat-options")?.remove();
  if (!options.length) return;
  const container = document.createElement("div");
  container.id = "chat-options";
  container.className = "chat-options";
  chatMessages.appendChild(container);
  options.forEach((option) => {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.chatAction = option.action;
    button.dataset.chatValue = option.value || "";
    button.textContent = option.label;
    container.appendChild(button);
  });
  chatMessages.scrollTop = chatMessages.scrollHeight;
};

const showHomeOptions = () => {
  chatState = "home";
  if (chatInput) chatInput.placeholder = "Напишите сообщение…";
  setChatOptions([
    { label: "Записаться на услугу", action: "booking" },
    { label: "Узнать цены", action: "prices" },
    { label: "Адрес и график работы", action: "address" },
  ]);
};

const startBooking = () => {
  chatState = "booking-service";
  booking = {};
  if (chatInput) chatInput.placeholder = "Или напишите свою услугу";
  setChatOptions([]);
  botReply("Конечно! Какую услугу хотите выбрать?", () => {
    setChatOptions([
      { label: "Женская стрижка", action: "service", value: "Женская стрижка" },
      { label: "Мужская стрижка", action: "service", value: "Мужская стрижка" },
      { label: "Окрашивание", action: "service", value: "Окрашивание" },
      {
        label: "Уход за волосами",
        action: "service",
        value: "Уход за волосами",
      },
    ]);
  });
};

const openChatWithService = (serviceName) => {
  openChat();
  booking = { service: serviceName };
  chatState = "booking-datetime";
  if (chatInput) chatInput.placeholder = "Например: суббота в 11:30";
  setChatOptions([]);
  addChatMessage(`Выбрана услуга: ${serviceName}`, "user");
  botReply(
    "Отличный выбор! Назовите удобный день и время, например: «завтра в 14:00».",
  );
};

document.querySelectorAll(".price-item").forEach((item) => {
  const triggerBooking = () => openChatWithService(item.dataset.serviceName);
  item.addEventListener("click", triggerBooking);
  item.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      triggerBooking();
    }
  });
});

document.querySelectorAll("[data-open-booking]").forEach((btn) => {
  btn.addEventListener("click", () => {
    openChat();
    startBooking();
  });
});

const showPrices = () => {
  chatState = "home";
  setChatOptions([]);
  botReply(
    "Основные цены салона:\n• женские стрижки — от 650 ₽\n• мужские стрижки — от 600 ₽\n• окрашивание — от 2 000 ₽\n• уходовые процедуры — от 1 300 ₽",
    () => {
      setChatOptions([
        { label: "Записаться", action: "booking" },
        { label: "Адрес и график работы", action: "address" },
      ]);
    },
  );
};

const showAddress = () => {
  chatState = "home";
  setChatOptions([]);
  botReply(
    "Мы находимся по адресу: г. Уссурийск, ул. Арсеньева, 27.\nРаботаем ежедневно с 9:00 до 18:00.",
    () => {
      setChatOptions([
        { label: "Записаться", action: "booking" },
        { label: "Узнать цены", action: "prices" },
      ]);
    },
  );
};

chatMessages?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-chat-action]");
  if (!button) return;

  const action = button.dataset.chatAction;
  if (action === "booking") {
    startBooking();
  } else if (action === "prices") {
    showPrices();
  } else if (action === "address") {
    showAddress();
  } else if (action === "home") {
    showHomeOptions();
  } else if (action === "service") {
    addChatMessage(button.dataset.chatValue, "user");
    booking.service = button.dataset.chatValue;
    chatState = "booking-datetime";
    if (chatInput) chatInput.placeholder = "Например: суббота в 11:30";
    setChatOptions([]);
    botReply(
      "Отлично. Назовите удобный день и время, например: «завтра в 14:00».",
    );
  }
});

const sanitizeHtml = (text) => {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
};

chatForm?.addEventListener("submit", (event) => {
  event.preventDefault();

  if (honeypot && honeypot.value.trim() !== "") {
    chatInput.value = "";
    honeypot.value = "";
    return;
  }

  const now = Date.now();
  if (now - lastSubmitTime < SUBMIT_COOLDOWN_MS) return;

  const text = chatInput.value.trim();
  if (!text) return;

  lastSubmitTime = now;
  const safeText = sanitizeHtml(text);

  addChatMessage(safeText, "user");
  chatInput.value = "";

  if (chatState === "booking-service") {
    booking.service = safeText;
    chatState = "booking-datetime";
    chatInput.placeholder = "Например: суббота в 11:30";
    botReply(
      "Хорошо. Назовите удобный день и время, например: «завтра в 14:00».",
    );
  } else if (chatState === "booking-datetime") {
    booking.datetime = safeText;
    chatState = "booking-phone";
    chatInput.placeholder = "Номер телефона";
    botReply("Пожалуйста, оставьте номер телефона для подтверждения записи.");
  } else if (chatState === "booking-phone") {
    booking.phone = safeText;
    chatState = "done";
    chatInput.placeholder = "Напишите сообщение…";
    const typing = addChatMessage("Оформляю заявку...", "bot");
    typing.classList.add("typing-indicator");
    setTimeout(() => {
      typing.remove();
      addBookingConfirmation();
      setChatOptions([
        { label: "Новая запись", action: "booking" },
        { label: "Вернуться в начало", action: "home" },
      ]);
    }, 500);
  } else {
    botReply(
      "Я могу помочь с записью, ценами или режимом работы — выберите нужный пункт ниже.",
      () => {
        showHomeOptions();
      },
    );
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeMenu();
    closeChat();
    closeLightbox();
  }
});
// --- Интерактивный квиз-калькулятор ---
const quizBody = document.querySelector("#quiz-body");
const quizStepLabel = document.querySelector("#quiz-step-label");
const quizBarFill = document.querySelector("#quiz-bar-fill");
const quizSteps = [
  {
    question: "1. Какая у вас длина волос?",
    options: [
      {
        title: "Короткие",
        desc: "Выше плеч / пикси / короткий боб",
        add: 0,
        imgs: [
          "haircuts/medium/2.webp",
          "haircuts/medium/3.webp",
          "haircuts/medium/4.webp",
        ],
      },
      {
        title: "Средние",
        desc: "До плеч или чуть ниже",
        add: 350,
        imgs: [
          "haircuts/short/1.webp",
          "haircuts/short/2.webp",
          "haircuts/short/3.webp",
        ],
      },
      {
        title: "Длинные",
        desc: "Ниже лопаток",
        add: 750,
        imgs: [
          "haircuts/long/1.webp",
          "haircuts/long/2.webp",
          "haircuts/long/3.webp",
        ],
      },
    ],
  },
  {
    question: "2. Какую услугу планируете?",
    options: [
      {
        title: "Стрижка и укладка",
        desc: "Подбор формы + мытьё и сушка",
        add: 800,
      },
      { title: "Окрашивание", desc: "В один тон или тонирование", add: 2600 },
      {
        title: "Сложная техника",
        desc: "Аиртач, мелирование, выход из тёмного",
        add: 4200,
      },
    ],
  },
  {
    question: "3. Добавить уход для блеска и защиты?",
    options: [
      { title: "Без доп. ухода", desc: "Стандартный базовый бальзам", add: 0 },
      {
        title: "Экспресс-маска",
        desc: "Питание и гладкость за 15 минут",
        add: 600,
      },
      {
        title: "Глубокое восстановление",
        desc: "Botox или холодный уход",
        add: 1500,
      },
    ],
  },
];

let quizStep = 0;
let quizAnswers = [];

const renderQuiz = () => {
  if (!quizBody) return;

  if (quizStep < quizSteps.length) {
    const current = quizSteps[quizStep];
    quizStepLabel.textContent = `Шаг ${quizStep + 1} из ${quizSteps.length}`;
    quizBarFill.style.width = `${((quizStep + 1) / quizSteps.length) * 100}%`;

    quizBody.innerHTML = `
      <p class="quiz-question">${current.question}</p>
      <div class="quiz-options">
        ${current.options
          .map(
            (opt, idx) => `
          <button type="button" class="quiz-option ${opt.imgs ? "has-img" : ""}" data-quiz-idx="${idx}">
            ${
              opt.imgs
                ? `
              <div class="quiz-collage">
                ${opt.imgs.map((src) => `<img src="${src}" alt="${opt.title}" loading="lazy" onerror="if(!this.dataset.tried){this.dataset.tried=1;this.src=this.src.endsWith('.webp')?this.src.replace('.webp','.jpg'):this.src.replace('.jpg','.webp');}">`).join("")}
              </div>
            `
                : ""
            }
            <div class="${opt.imgs ? "quiz-option-text" : ""}">
              ${!opt.imgs ? `<div class="quiz-option-num">0${idx + 1}</div>` : ""}
              <strong>${opt.title}</strong>
              <span>${opt.desc}</span>
            </div>
          </button>
        `,
          )
          .join("")}
      </div>
    `;

    quizBody.querySelectorAll(".quiz-option").forEach((btn) => {
      btn.addEventListener("click", () => {
        const chosen = current.options[Number(btn.dataset.quizIdx)];
        quizAnswers.push(chosen);
        quizStep++;
        renderQuiz();
      });
    });
  } else {
    const total = quizAnswers.reduce(
      (sum, item) => sum + Number(item.add || 0),
      0,
    );
    const summaryText = quizAnswers.map((a) => a.title).join(" · ");
    quizStepLabel.textContent = "Расчёт готов";
    quizBarFill.style.width = "100%";

    quizBody.innerHTML = `
      <div class="quiz-result">
        <div>
          <span class="quiz-result-bonus">Бонус: укладка в подарок при онлайн-записи</span>
          <p class="quiz-result-price">~ ${total.toLocaleString("ru-RU")} ₽</p>
          <p class="quiz-result-summary">Выбрано: ${summaryText}</p>
        </div>
        <div class="quiz-actions">
          <button type="button" class="button button-dark" id="quiz-book-btn">Зафиксировать цену <span>↗</span></button>
          <button type="button" class="quiz-reset" id="quiz-reset-btn">Пересчитать заново</button>
        </div>
      </div>
    `;
  }
};

quizBody?.addEventListener("click", (e) => {
  if (e.target.closest("#quiz-book-btn")) {
    const total = quizAnswers.reduce(
      (sum, item) => sum + Number(item.add || 0),
      0,
    );
    const summaryText = quizAnswers.map((a) => a.title).join(" · ");
    openChatWithService(
      `Расчёт по квизу (~${total.toLocaleString("ru-RU")} ₽): ${summaryText}`,
    );
  }
  if (e.target.closest("#quiz-reset-btn")) {
    quizStep = 0;
    quizAnswers = [];
    renderQuiz();
  }
});

renderQuiz();
