// --- Мобильное меню ---

const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");
const headerLinks = document.querySelectorAll(".site-header a");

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
    isOpen ? "Открыть меню" : "Закрыть меню"
  );
  mainNav.classList.toggle("is-open", !isOpen);
  document.body.classList.toggle("menu-open", !isOpen);
});

mainNav?.addEventListener("click", (event) => {
  if (event.target.closest("a")) closeMenu();
});

headerLinks.forEach((link) => {
  link.addEventListener("click", () => {
    if (window.innerWidth <= 900) closeMenu();
  });
});

// --- Быстрый заказ: подставить товар в форму и прокрутить к ней ---

const orderForm = document.querySelector("#order-form");
const detailsField = orderForm ? orderForm.querySelector('textarea[name="details"]') : null;
const categorySelect = orderForm ? orderForm.querySelector('select[name="category"]') : null;

const categoryMap = {
  bread: "Хлеб и булочки",
  pastries: "Пирожные",
  cakes: "Торт на заказ",
};

document.querySelectorAll(".button-quick").forEach((button) => {
  button.addEventListener("click", () => {
    const card = button.closest(".product-card");
    if (!card) return;

    const productName = card.dataset.productName || "";
    const productPrice = card.dataset.productPrice || "";
    const productCategory = card.dataset.category || "";

    // Подставляем название и цену в детали заказа
    if (detailsField) {
      detailsField.value = `${productName} — ${productPrice} ₽`;
    }

    // Подставляем категорию в селект
    if (categorySelect && categoryMap[productCategory]) {
      Array.from(categorySelect.options).forEach((option) => {
        if (option.value === productCategory) {
          option.selected = true;
        } else {
          option.selected = false;
        }
      });
    }

    // Прокрутка к форме заказа
    const orderSection = document.querySelector("#order");
    if (orderSection) {
      orderSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
});

// --- Фильтрация каталога ---

const filterButtons = document.querySelectorAll(".filter-button");
const productCards = document.querySelectorAll(".product-card");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const selectedCategory = button.dataset.filter;

    filterButtons.forEach((filterButton) => {
      const isActive = filterButton === button;
      filterButton.classList.toggle("is-active", isActive);
      filterButton.setAttribute("aria-pressed", String(isActive));
    });

    productCards.forEach((card) => {
      card.hidden =
        selectedCategory !== "all" &&
        card.dataset.category !== selectedCategory;
    });
  });
});

// --- Плавное появление блоков при скролле (reveal) ---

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
    { threshold: 0.12 }
  );

  reveals.forEach((element, index) => {
    element.style.transitionDelay = `${Math.min(index % 4, 3) * 70}ms`;
    observer.observe(element);
  });
} else {
  reveals.forEach((element) => element.classList.add("is-visible"));
}

// --- Квиз-конструктор: подбор идеального десерта ---

const quizSteps = document.querySelectorAll(".quiz-step");
const quizResult = document.querySelector(".quiz-result");
const quizOptions = document.querySelectorAll(".quiz-option");
const quizNextButtons = document.querySelectorAll(".quiz-next");
const quizBackButtons = document.querySelectorAll(".quiz-back");
const quizOrderButton = document.querySelector(".quiz-order");
const stepDots = document.querySelectorAll(".quiz-step-dot");
const currentStepText = document.querySelector(".quiz-current-step");

const quizState = { occasion: "", taste: "", guests: "" };
let currentStep = 1;

const recommendations = {
  "день рождения": {
    шоколадный: "Шоколадный медовик",
    ягодный: "Праздничный торт с ягодами",
    классический: "Торт «Красный бархат»",
  },
  "в подарок": {
    шоколадный: "Шоколадный медовик",
    ягодный: "Праздничный торт с ягодами",
    классический: "Торт «Красный бархат»",
  },
  "к чаю": {
    шоколадный: "Шоколадный фондан",
    ягодный: "Клубничное пирожное",
    классический: "Булочки с изюмом к чаю",
  },
};

const guestLabels = {
  "1-2": "1–2 гостя",
  "3-6": "3–6 гостей",
  "6+": "компании (6+ гостей)",
};

const resultDescriptions = {
  "Шоколадный медовик": "Мёд, шоколад и нежный сливочный крем.",
  "Праздничный торт с ягодами": "Свежие ягоды и воздушный крем.",
  "Торт «Красный бархат»": "Бархатный бисквит и сырный крем.",
  "Шоколадный фондан": "Тёплый шоколад с жидким центром.",
  "Клубничное пирожное": "Свежая клубника и сливки.",
  "Булочки с изюмом к чаю": "Пышные булочки с ароматным изюмом.",
  "Хлеб из печи с тёплой корочкой": "Традиционная рецептура, хрустящая корочка.",
};

function showStep(step) {
  currentStep = step;

  quizSteps.forEach((stepEl) => {
    stepEl.classList.toggle(
      "is-active",
      Number(stepEl.dataset.step) === step
    );
  });

  stepDots.forEach((dot, index) => {
    dot.classList.toggle("is-active", index < step);
  });

  currentStepText.textContent = String(step);
  quizResult.classList.remove("is-active");
}

quizOptions.forEach((button) => {
  button.addEventListener("click", () => {
    const stepEl = button.closest(".quiz-step");
    const answerType = button.dataset.answer;
    const value = button.dataset.value;

    quizState[answerType] = value;

    stepEl.querySelectorAll(".quiz-option").forEach((option) => {
      option.classList.toggle("is-active", option === button);
    });

    const nextButton = stepEl.querySelector(".quiz-next");
    if (nextButton) nextButton.disabled = false;
  });
});

quizNextButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (currentStep < 3) {
      showStep(currentStep + 1);
    } else {
      showResult();
    }
  });
});

quizBackButtons.forEach((button) => {
  button.addEventListener("click", () => {
    showStep(currentStep > 1 ? currentStep - 1 : 1);
  });
});

function findCardByName(name) {
  return document.querySelector(`[data-product-name="${name}"]`);
}

function showResult() {
  const { occasion, taste } = quizState;
  const recommendedName =
    (recommendations[occasion] && recommendations[occasion][taste]) ||
    "Хлеб из печи с тёплой корочкой";

  const card = findCardByName(recommendedName);
  const name = card ? card.dataset.productName : recommendedName;
  const price = card ? card.dataset.productPrice : "";
  const badge = card ? card.querySelector(".product-badge").textContent : "";
  const img = card ? card.querySelector("img").src : "";
  const alt = card ? card.querySelector("img").alt : "";

  const resultImg = quizResult.querySelector(".quiz-result-img");
  resultImg.src = img;
  resultImg.alt = alt;

  quizResult.querySelector(".quiz-result-badge").textContent = badge;
  quizResult.querySelector(".quiz-result-name").textContent = name;
  quizResult.querySelector(".quiz-result-price").textContent = price
    ? `${price} ₽`
    : "";
  quizResult.querySelector(".quiz-result-desc").textContent =
    resultDescriptions[name] || "";

  quizResult.classList.add("is-active");
  quizResult.scrollIntoView({ behavior: "smooth", block: "center" });
}

quizOrderButton?.addEventListener("click", () => {
  const { occasion, taste, guests } = quizState;
  const recommendedName =
    (recommendations[occasion] && recommendations[occasion][taste]) ||
    "Хлеб из печи с тёплой корочкой";

  const card = findCardByName(recommendedName);
  const name = card ? card.dataset.productName : recommendedName;
  const price = card ? card.dataset.productPrice : "";
  const category = card ? card.dataset.category : "";

  const details =
    `Заказ из квиза: ${name} — ${price} ₽. ` +
    `Повод: ${occasion}. Вкус: ${taste}. На ${guestLabels[guests] || ""}.`;

  if (detailsField) {
    detailsField.value = details;
  }

  if (categorySelect && categoryMap[category]) {
    Array.from(categorySelect.options).forEach((option) => {
      option.selected = option.value === category;
    });
  }

  const orderSection = document.querySelector("#order");
  if (orderSection) {
    orderSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }
});

// --- Модальное окно подтверждения заявки ---

const modal = document.getElementById("order-modal");
const modalCloseTriggers = document.querySelectorAll("[data-modal-close]");

function openModal() {
  if (!modal) return;
  modal.classList.add("is-open");
  modal.removeAttribute("hidden");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  if (!modal) return;
  modal.classList.remove("is-open");
  modal.setAttribute("hidden", "");
  document.body.style.overflow = "";
}

modalCloseTriggers.forEach((trigger) => {
  trigger.addEventListener("click", closeModal);
});

modal?.addEventListener("click", (event) => {
  if (
    event.target === modal ||
    event.target.classList.contains("modal-overlay")
  ) {
    closeModal();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && modal && !modal.hasAttribute("hidden")) {
    closeModal();
  }
});

// --- Отправка формы и Telegram Bot API ---

const TELEGRAM_BOT_TOKEN = ""; // токен бота, полученный у @BotFather
const TELEGRAM_CHAT_ID = ""; // ID чата пекарни (узнать можно у @userinfobot)

async function sendToTelegram(formData) {
  const text =
    "<b>Новая заявка с сайта пекарни «Тёплый хлеб»</b>\n" +
    `Имя: ${formData.get("name")}\n` +
    `Телефон: ${formData.get("phone")}\n` +
    `Категория: ${formData.get("category")}\n` +
    `Детали: ${formData.get("details")}`;

  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    console.log(
      "Telegram не настроен. Готовый текст сообщения для отправки:\n",
      text
    );
    return;
  }

  try {
    await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text,
        parse_mode: "HTML",
      }),
    });
  } catch (error) {
    console.error("Не удалось отправить заявку в Telegram:", error);
  }
}

orderForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(orderForm);

  await sendToTelegram(formData);
  openModal();
  orderForm.reset();
});
