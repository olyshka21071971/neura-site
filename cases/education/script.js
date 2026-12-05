(() => {
  "use strict";

  const data = window.HISTORY_DATA;
  if (!data) {
    throw new Error(
      "Не загружена база данных страницы: проверьте подключение data.js.",
    );
  }

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [
    ...root.querySelectorAll(selector),
  ];

  const CAUSALITY_SETS = [
    {
      id: "baptism-988",
      event: "Крещение Руси",
      date: "988 г.",
      causeIndex: 0,
      consequenceIndex: 1,
      cards: [
        {
          text: "Желание князя Владимира Святославича объединить восточнославянские племены одной государственной верой и усилить центральную княжескую власть в Киeве",
        },
        {
          text: "Появление русской митрополии, строительство первых каменных храмов и приобщение Руси к византийской культуре, письменности и искусства",
        },
        {
          text: "Захват Константинополя турками-османами в 1453 году и конец Византийской империи",
        },
        {
          text: "Причиной Крещения Руси считают появление митрополии и храмов в 988 году",
        },
      ],
      cause:
        "Желание князя Владимира Святославича объединить восточнославянские племены одной государственной верой и усилить центральную княжескую власть в Киеве",
      consequence:
        "Появление русской митрополии, строительство первых каменных храмов и приобщение Руси к византийской культуре, письменности и искусству",
      traps: [
        "Захват Константинополя турками-османами в 1453 году и конец Византийской империи",
        "Причиной Крещения Руси считают появление митрополии и храмов в 988 году",
      ],
      commentOk:
        "ФИПИ засчитывает такую связь на 2 балла: идея единой веры и усиления княжеской власти прямо ведёт к Крещению 988 года, а из события вытекает появление митрополии, храмов и связи с византийской культурой.<br><br>Разбор ловушек: «Захват Константинополя в 1453 году» — событие из другой эпохи, оно не объясняет и не является следствием Крещения Руси. «Появление митрополии и храмов» — это последствие крещения, а не его причина (роли перепутаны местами).",
      commentError:
        "Цепочка собрана с ошибкой: причина и/или последствие не соответствуют ключевой формулировке события «Крещение Руси 988 г.».<br><br>Разбор ловушек: «Захват Константинополя в 1453 году» — событие другой эпохи. «Появление митрополии и храмов» — последствие, а не причина.",
    },
    {
      id: "reform-1861",
      event: "Отмена крепостного права",
      date: "1861 г.",
      causeIndex: 0,
      consequenceIndex: 1,
      cards: [
        {
          text: "Кризис крепостнической экономики, пример реформ в Западной Европе и угроза крестьянских волнений перед императором Александром II",
        },
        {
          text: "Появление наёмных рабочих, развитие промышленности и формирование зачатков российского капитализма",
        },
        { text: "Вступление России в Первая мировую войну в 1914 году" },
        {
          text: "Причиной реформы 1861 года считают появление наёмных рабочих и развитие промышленности",
        },
      ],
      cause:
        "Кризис крепостнической экономики, пример реформ в Западной Европе и угроза крестьянских волнений перед императором Александром II",
      consequence:
        "Появление наёмных рабочих, развитие промышленности и формирование зачатков российского капитализма",
      traps: [
        "Вступление России в Первую мировую войну в 1914 году",
        "Причиной реформы 1861 года считают появление наёмных рабочих и развитие промышленности",
      ],
      commentOk:
        "ФИПИ засчитывает такую связь на 2 балла: кризис крепостничества и угроза волнений привели к реформе 1861 года, а после неё появились наёмные рабочие и зачатки капитализма.<br><br>Разбор ловушек: «Первая мировая война в 1914 году» — событие другой эпохи, не связанное с отменой крепостного права. «Появление наёмных рабочих…» — это последствие реформы, а не её причина.",
      commentError:
        "Цепочка собрана с ошибкой для события «Отмена крепостного права 1861 г.». Проверьте, какая формулировка является предпосылкой реформы, а какая — её итогом.<br><br>Разбор ловушек: «Первая мировая война в 1914 году» — событие другой эпохи. «Появление наёмных рабочих…» — последствие, а не причина.",
    },
  ];

  function renderTimeline() {
    const tabs = $("#era-tabs");
    const intro = $("#timeline-intro");
    const track = $("#timeline-track");
    if (
      !tabs ||
      !intro ||
      !track ||
      !Array.isArray(data.eras) ||
      data.eras.length === 0
    )
      return;
    let activeEra = 0;

    function render() {
      tabs.innerHTML = data.eras
        .map(
          (era, index) => `
        <button class="era-tab${index === activeEra ? " is-active" : ""}" type="button"
          role="tab" id="era-tab-${index}" aria-selected="${index === activeEra}"
          aria-controls="timeline-track" data-era="${index}">${era.name}</button>`,
        )
        .join("");
      const era = data.eras[activeEra];
      intro.innerHTML = `<h3>${era.name}</h3><p>${era.years} · ${era.overview}<br><strong>Правители:</strong> ${era.rulers}</p>`;
      track.innerHTML = era.dates
        .map(
          (item) => `
        <article class="timeline-item">
          <time>${item.date}</time><h4>${item.title}</h4>
          <p>${item.detail}</p><p class="timeline-world"><strong>Всеобщая история:</strong> ${item.world}</p>
        </article>`,
        )
        .join("");
    }

    tabs.addEventListener("click", (event) => {
      const tab = event.target.closest("[data-era]");
      if (!tab) return;
      activeEra = Number(tab.dataset.era);
      render();
    });
    render();
  }

  function renderBattles() {
    const map = $("#historical-map");
    const markers = $("#historical-map-markers");
    const card = $("#battle-card");
    const events = data.historicalMapEvents;
    let activeEvent = null;

    function renderMarkers() {
      const { width, height } = map.viewBox.baseVal;
      markers.innerHTML = events
        .map((item) => {
          const x = (width * item.x) / 100;
          const y = (height * item.y) / 100;
          const year = item.date.match(/\d{4}/)?.[0] || item.date;
          const selected = item.id === activeEvent?.id;
          return `<g class="battle-point${selected ? " is-selected" : ""}" role="button" tabindex="0"
          aria-label="${item.title}, ${item.date}" aria-pressed="${selected}" data-event="${item.id}"
          transform="translate(${x} ${y})"><circle class="point-pulse" r="18" />
          <circle class="point-core" r="7" /><text y="-18">${year}</text></g>`;
        })
        .join("");
    }

    function showEvent(item) {
      if (!item || item.id === activeEvent?.id) return;
      activeEvent = item;
      renderMarkers();
      card.classList.add("is-updating");
      requestAnimationFrame(() => {
        card.innerHTML = `
          <span class="battle-date">${item.date}</span><h3>${item.title}</h3>
          <dl><div><dt>Место</dt><dd>${item.region}</dd></div>
          <div><dt>Полководцы</dt><dd>${item.commanders}</dd></div>
          <div><dt>Итог</dt><dd>${item.outcome}</dd></div></dl>
          <p class="battle-tip"><strong>Ловушка на карте ЕГЭ</strong><br>${item.egeTip.replace(/^Ловушка на карте ЕГЭ:\s*/, "")}</p>`;
        requestAnimationFrame(() => card.classList.remove("is-updating"));
      });
    }

    markers.addEventListener("click", (event) => {
      const marker = event.target.closest("[data-event]");
      if (marker)
        showEvent(events.find((item) => item.id === marker.dataset.event));
    });
    markers.addEventListener("keydown", (event) => {
      const marker = event.target.closest("[data-event]");
      if (marker && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        showEvent(events.find((item) => item.id === marker.dataset.event));
      }
    });
    renderMarkers();
    showEvent(events[0]);
  }

  function renderCulture() {
    const grid = $("#culture-grid");
    grid.innerHTML = data.monuments
      .map(
        (item) => `
      <button class="culture-card" type="button" data-century="${item.century}"
        aria-label="Показать ответ: ${item.title}" aria-pressed="false" style="--culture-bg:${item.bg}">
        <span class="culture-inner">
          <span class="culture-face culture-front">
            <span class="culture-art">
              <img src="${item.image}" alt="${item.title}" loading="lazy"
                onerror="this.onerror=null;this.parentElement.classList.add('is-image-fallback');this.remove()">
              <span class="culture-century">${item.centuryLabel}</span>
              <span class="culture-image-fallback" role="img"
                aria-label="${item.title}, ${item.centuryLabel}">${item.title}</span>
            </span>
            <span class="culture-title-line"><span><span class="culture-title">${item.title}</span>
              <span class="flip-hint">Проверить →</span></span></span>
          </span>
          <span class="culture-face culture-back">
            <span class="culture-title-line"><span><span class="culture-century">${item.centuryLabel}</span>
              <span class="culture-title">${item.title}</span></span></span>
            <dl><div><dt>Автор / архитектор</dt><dd>${item.author}</dd></div>
              <div><dt>Стиль</dt><dd>${item.style}</dd></div>
              <div><dt>Ловушка ФИПИ</dt><dd>${item.trap}</dd></div></dl>
          </span>
        </span>
      </button>`,
      )
      .join("");

    grid.addEventListener("click", (event) => {
      const card = event.target.closest(".culture-card");
      if (!card) return;
      const flipped = card.classList.toggle("is-flipped");
      card.setAttribute("aria-pressed", String(flipped));
    });

    $$(".filter-chip").forEach((button) =>
      button.addEventListener("click", () => {
        $$(".filter-chip").forEach((chip) => {
          const active = chip === button;
          chip.classList.toggle("is-active", active);
          chip.setAttribute("aria-pressed", String(active));
        });
        $$(".culture-card", grid).forEach((card) => {
          card.hidden =
            button.dataset.century !== "all" &&
            card.dataset.century !== button.dataset.century;
        });
      }),
    );
  }

  function renderQuiz() {
    const content = $("#quiz-content");
    const progressLabel = $("#quiz-progress-label");
    const progressBar = $("#quiz-progress-bar");
    const scoreLabel = $("#quiz-score-label");
    let current = 0;
    let score = 0;

    function showResult() {
      const percent = score / data.quiz.length;
      const level =
        percent >= 0.8
          ? "Крепкая база"
          : percent >= 0.55
            ? "Хороший старт"
            : "Есть что повторить";
      progressLabel.textContent = `Результат: ${score} из ${data.quiz.length}`;
      scoreLabel.textContent = `Правильных ответов: ${score}`;
      progressBar.style.width = "100%";
      content.innerHTML = `
        <div class="quiz-result"><span class="result-kicker">Твой результат</span>
          <strong>${score}<small> / ${data.quiz.length}</small></strong><h3>${level}</h3>
          <p>${score === data.quiz.length ? "Отлично! Продолжай поддерживать знания регулярной практикой." : "Разбери пояснения к вопросам и повтори темы, где ошибся."}</p>
          <button class="button button-dark" type="button" data-quiz-restart>Пройти заново ↻</button>
        </div>`;
      $("[data-quiz-restart]", content).addEventListener("click", () => {
        current = 0;
        score = 0;
        renderQuestion();
      });
    }

    function renderQuestion() {
      if (current >= data.quiz.length) {
        showResult();
        return;
      }
      const item = data.quiz[current];
      progressLabel.textContent = `Вопрос ${current + 1} из ${data.quiz.length}`;
      scoreLabel.textContent = `Правильных ответов: ${score}`;
      progressBar.style.width = `${(current / data.quiz.length) * 100}%`;
      content.innerHTML = `
        <p class="quiz-topic">${item.topic}</p>
        <p class="quiz-question">${item.question}</p>
        <div class="quiz-options">${item.options
          .map(
            (option, index) =>
              `<button class="quiz-option" type="button" data-answer="${index}">${option}</button>`,
          )
          .join("")}</div>
        <div class="quiz-feedback" id="quiz-feedback" aria-live="polite"></div>`;
      $$(".quiz-option", content).forEach((button) =>
        button.addEventListener("click", () => {
          if (button.disabled) return;
          const selected = Number(button.dataset.answer);
          const correct = selected === item.correctIndex;
          if (correct) score += 1;
          scoreLabel.textContent = `Правильных ответов: ${score}`;
          $$(".quiz-option", content).forEach((option, index) => {
            option.disabled = true;
            if (index === item.correctIndex) option.classList.add("is-correct");
            else if (index === selected) option.classList.add("is-wrong");
          });
          const feedback = $("#quiz-feedback", content);
          feedback.className = `quiz-feedback ${correct ? "is-success" : "is-error"}`;
          feedback.innerHTML = `<strong>${correct ? "Верно!" : "Ответ неверный."}</strong> ${item.explanation}
          <button class="button button-outline" type="button" data-quiz-next>Следующий вопрос →</button>`;
          $("[data-quiz-next]", feedback).addEventListener("click", () => {
            current += 1;
            renderQuestion();
          });
        }),
      );
    }
    renderQuestion();
  }

  function setupErrorTrainer() {
    const passage = $("#passage");
    const feedback = $("#exercise-feedback");
    const count = $("#mistakes-count");
    const tabs = $("#error-text-tabs");
    const title = $("#exercise-title");
    const instruction = $("#exercise-instruction");
    let activeTextIndex = 0;
    let activeText = data.errorTextsData[activeTextIndex];
    let found = 0;

    function updateCount() {
      count.textContent = `Найдено: ${found} из 3`;
    }

    function reset() {
      found = 0;
      updateCount();
      feedback.textContent = "Ошибки появятся здесь после выбора фразы.";
      feedback.className = "exercise-feedback";
      render();
    }

    function render() {
      activeText = data.errorTextsData[activeTextIndex];
      title.textContent = activeText.title;
      instruction.textContent = activeText.instruction;
      tabs.innerHTML = data.errorTextsData
        .map(
          (item, index) =>
            `<button class="error-text-tab${index === activeTextIndex ? " is-active" : ""}" type="button"
          role="tab" id="error-text-tab-${item.id}" aria-selected="${index === activeTextIndex}"
          aria-controls="passage" data-text-index="${index}">Отрывок ${index + 1}</button>`,
        )
        .join("");
      passage.innerHTML = activeText.segments
        .map(
          (segment, index) => `
        <div class="phrase-wrap">
          <button type="button" class="phrase" data-segment="${index}">${segment.text}</button>
        </div>`,
        )
        .join("");
    }

    tabs.addEventListener("click", (event) => {
      const tab = event.target.closest("[data-text-index]");
      if (!tab) return;
      activeTextIndex = Number(tab.dataset.textIndex);
      reset();
    });

    passage.addEventListener("click", (event) => {
      const button = event.target.closest("[data-segment]");
      if (!button || button.disabled) return;
      const segment = activeText.segments[Number(button.dataset.segment)];
      button.disabled = true;
      if (segment.isError) {
        button.classList.add("is-correct");
        found += 1;
        updateCount();
        const correction = document.createElement("p");
        correction.className = "correction-card";
        correction.textContent = segment.correction;
        button.parentElement.append(correction);
        feedback.textContent =
          found === 3
            ? "Отлично, все три ошибки найдены!"
            : "Ошибка найдена. Продолжай искать остальные.";
        feedback.className = "exercise-feedback is-success";
      } else {
        button.classList.add("is-neutral");
        feedback.textContent = "В этом предложении ошибки нет";
        feedback.className = "exercise-feedback is-neutral";
      }
    });

    $("#reset-exercise").addEventListener("click", reset);
    render();
  }

  function setupCalculator() {
    const form = $("#calculator-form");
    const result = $("#plan-result");
    const levelNames = {
      zero: "с нуля",
      base: "с базой",
      advanced: "с уровнем 60+",
    };
    const primaryRanges = { 70: "30–32", 80: "34–36", 90: "39–43" };

    function calculate() {
      const values = new FormData(form);
      const level = values.get("level");
      const goal = Number(values.get("goal"));
      const months = Number(values.get("months"));
      const weekly = Math.min(
        5,
        Math.max(
          2,
          Math.ceil(
            (goal >= 90 ? 4 : goal >= 80 ? 3 : 2) +
              (level === "zero" ? 1 : level === "advanced" ? -1 : 0) +
              (months <= 2 ? 1 : months >= 8 ? -1 : 0),
          ),
        ),
      );
      const format =
        goal >= 90 || level === "zero" ? "Индивидуально" : "Мини-группа";
      const lessonPrice = format === "Индивидуально" ? 2800 : 1400;
      const monthlyCost = Math.round((weekly * 4.3 * lessonPrice) / 100) * 100;
      const blocks =
        months <= 2
          ? [
              "Задания 1–8: хронология, события и личности",
              "Задания 9–15: культура, карты и причинно-следственные связи",
              "Задания 16–22: источники, аргументация и пробники",
            ]
          : [
              "Задания 1–8: эпохи, даты и исторические деятели",
              "Задания 9–15: культура, карты и ключевые процессы",
              "Задания 16–22: анализ источников и развёрнутые ответы",
              "Регулярные пробники и разбор ошибок",
            ];
      result.innerHTML = `
        <span class="result-kicker">План по модели · 22 задания · ${months} ${months === 1 ? "месяц" : "месяцев"}</span>
        <h3>Маршрут к ${goal === 90 ? "90+" : goal} баллам</h3>
        <p class="primary-estimate">Ориентир: ${primaryRanges[goal]} из 43 первичных баллов. Перевод не является официальной шкалой ФИПИ.</p>
        <div class="plan-metrics">
          <div class="plan-metric"><strong>${weekly}×</strong><span>занятий в неделю</span></div>
          <div class="plan-metric"><strong>${format}</strong><span>рекомендуемый формат</span></div>
          <div class="plan-metric"><strong>${levelNames[level]}</strong><span>текущий уровень</span></div>
        </div>
        <h4>Блоки подготовки</h4><ul>${blocks.map((block) => `<li>${block}</li>`).join("")}</ul>
        <p class="plan-cost"><span>Демо-ориентир в месяц</span><strong>${new Intl.NumberFormat("ru-RU").format(monthlyCost)} ₽</strong></p>`;
    }

    form.addEventListener("change", calculate);
    calculate();
  }

  function setupPrivacyModal() {
    const modal = $("#privacy-modal");
    const backdrop = $("#privacy-backdrop");
    const closeBtn = $("#privacy-close");
    const links = $$("[data-modal='privacy']");

    function openModal() {
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      requestAnimationFrame(() => {
        modal.setAttribute("aria-hidden", "false");
        modal.classList.add("is-open");
      });
    }

    function closeModal() {
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      setTimeout(() => {
        modal.hidden = true;
      }, 300);
    }

    links.forEach((link) => {
      link.addEventListener("click", (event) => {
        event.preventDefault();
        openModal();
      });
    });

    closeBtn.addEventListener("click", closeModal);
    backdrop.addEventListener("click", closeModal);

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !modal.hidden) {
        closeModal();
      }
    });
  }

  function setupBooking() {
    const form = $("#booking-form");
    const message = $("#form-message");
    const warning = $("#consent-warning");
    const consent = form.elements.namedItem("consent");
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      warning.style.display = "none";
      if (consent && !consent.checked) {
        warning.style.display = "block";
        consent.focus();
        return;
      }
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      const entry = Object.fromEntries(new FormData(form).entries());
      try {
        const requests = JSON.parse(
          localStorage.getItem("historyTutorRequests") || "[]",
        );
        if (!Array.isArray(requests))
          throw new TypeError(
            "Локальное хранилище заявок имеет неверный формат.",
          );
        requests.push({ ...entry, createdAt: new Date().toISOString() });
        localStorage.setItem("historyTutorRequests", JSON.stringify(requests));
        message.textContent = `Спасибо, ${entry.name}! Заявка сохранена в демо-версии этого браузера. Для реальной отправки нужен backend или CRM.`;
        message.classList.add("is-success");
        form.reset();
      } catch (error) {
        console.error(
          "Не удалось сохранить заявку в локальном хранилище.",
          error,
        );
        message.textContent =
          "Не удалось сохранить заявку в этом браузере. Попробуй включить локальное хранилище или свяжись с репетитором другим способом.";
        message.classList.remove("is-success");
      }
    });
  }

  function setupChat() {
    const panel = $("#chat-panel");
    const toggle = $(".chat-toggle");
    const messages = $("#chat-messages");
    const input = $("#chat-input");

    function addMessage(text, type = "assistant") {
      const message = document.createElement("p");
      message.className = `chat-bubble${type === "user" ? " user" : ""}`;
      message.textContent = text;
      messages.append(message);
      messages.scrollTop = messages.scrollHeight;
    }

    function answerQuestion(question) {
      if (question === "booking") {
        addMessage(data.chatAnswers.booking);
        $("#booking").scrollIntoView({ behavior: "smooth" });
        return;
      }
      if (question === "updates" || question === "culture") {
        addMessage(data.chatAnswers[question]);
        return;
      }
      const text = question.toLowerCase();
      const key =
        text.includes("егэ") || text.includes("2027")
          ? "updates"
          : text.includes("культур") || text.includes("карт")
            ? "culture"
            : null;
      addMessage(
        key
          ? data.chatAnswers[key]
          : "Я демо-помощник без внешнего ИИ-сервиса. Выбери один из быстрых вопросов или оставь заявку на диагностику.",
      );
    }

    toggle.addEventListener("click", () => {
      const open = panel.hidden;
      panel.hidden = !open;
      panel.classList.toggle("chat-appear-active", open);
      toggle.setAttribute("aria-expanded", String(open));
      if (open) input.focus();
    });
    $(".chat-close").addEventListener("click", () => {
      panel.classList.remove("chat-appear-active");
      panel.hidden = true;
      toggle.setAttribute("aria-expanded", "false");
      toggle.focus();
    });
    $$(".quick-questions button").forEach((button) =>
      button.addEventListener("click", () => {
        addMessage(button.textContent, "user");
        answerQuestion(button.dataset.question);
      }),
    );
    $("#chat-form").addEventListener("submit", (event) => {
      event.preventDefault();
      const text = input.value.trim();
      if (!text) {
        input.focus();
        return;
      }
      addMessage(text, "user");
      input.value = "";
      answerQuestion(text);
    });
  }

  function setupNavigation() {
    const menuToggle = $(".menu-toggle");
    const mainNav = $(".main-nav");
    menuToggle.addEventListener("click", () => {
      const open = menuToggle.getAttribute("aria-expanded") !== "true";
      menuToggle.setAttribute("aria-expanded", String(open));
      mainNav.classList.toggle("is-open", open);
    });
    mainNav.querySelectorAll("a").forEach((link) =>
      link.addEventListener("click", () => {
        menuToggle.setAttribute("aria-expanded", "false");
        mainNav.classList.remove("is-open");
      }),
    );
  }

  function setupMotion() {
    const revealElements = $$(".reveal");
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1, rootMargin: "0px 0px -80px" },
      );
      revealElements.forEach((element) => observer.observe(element));
    } else {
      revealElements.forEach((element) => element.classList.add("visible"));
    }

    const layers = $$(".history-horizon .horizon-layer");
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let ticking = false;
    window.addEventListener(
      "scroll",
      () => {
        if (reducedMotion || ticking || !layers.length) return;
        ticking = true;
        requestAnimationFrame(() => {
          layers.forEach((layer, index) => {
            const factor = 0.05 + index * 0.045;
            layer.style.transform = `translate3d(${-window.scrollY * 0.015 + index * 5}px, ${window.scrollY * factor}px, 0)`;
          });
          ticking = false;
        });
      },
      { passive: true },
    );
  }

  renderTimeline();
  renderBattles();
  renderCulture();
  renderQuiz();
  setupErrorTrainer();
  setupCalculator();
  setupPrivacyModal();
  setupBooking();
  setupChat();
  setupNavigation();
  setupMotion();
  setupSourceTrainer();
  setupChronologyTrainer();
  setupCausalityTrainer();
  setupWorkbookBlock();

  function setupCausalityTrainer() {
    const panel = $("#trainer-causality");
    if (!panel) return;

    const causeSlot = panel.querySelector('[data-slot="cause"]');
    const consequenceSlot = panel.querySelector('[data-slot="consequence"]');
    const causeText = $("#causality-cause-text");
    const consequenceText = $("#causality-consequence-text");
    const eventTitle = $("#causality-event-title");
    const eventDate = $("#causality-event-date");
    const cardsEl = $("#causality-cards");
    const checkBtn = $("#causality-check");
    const nextBtn = $("#causality-next");
    const feedbackEl = $("#causality-feedback");
    const scoreEl = $("#causality-score");

    let currentIndex = 0;
    let order = [];
    let causeCardIndex = null;
    let consequenceCardIndex = null;
    let activeSlot = null;
    let locked = false;
    let chains = 0;
    try {
      chains = Number(localStorage.getItem("causalityChains") || 0);
    } catch (error) {
      chains = 0;
    }

    function setSlotText(el, text, filled) {
      el.textContent = text || "—";
      el.dataset.filled = String(!!filled);
      el.parentElement.classList.toggle("causality-slot--filled", !!filled);
    }

    function refreshSlotRing() {
      causeSlot.classList.toggle(
        "is-active",
        activeSlot === "cause" && causeCardIndex === null,
      );
      consequenceSlot.classList.toggle(
        "is-active",
        activeSlot === "consequence" && consequenceCardIndex === null,
      );
    }

    function renderCards() {
      const set = CAUSALITY_SETS[currentIndex];
      cardsEl.innerHTML = order
        .map(
          (cardIndex, position) =>
            `<button type="button" class="causality-card" data-position="${position}" role="option" aria-checked="false">${set.cards[cardIndex].text}</button>`,
        )
        .join("");
      panel.querySelectorAll(".causality-card").forEach((button) => {
        button.addEventListener("click", () =>
          handleCard(Number(button.dataset.position)),
        );
      });
      markUsedCards();
    }

    function markUsedCards() {
      panel.querySelectorAll(".causality-card").forEach((button, position) => {
        button.classList.toggle(
          "is-used",
          position === causeCardIndex || position === consequenceCardIndex,
        );
        button.disabled = locked;
      });
    }

    function render() {
      locked = false;
      activeSlot = null;
      causeCardIndex = null;
      consequenceCardIndex = null;
      const set = CAUSALITY_SETS[currentIndex];
      order = [...Array(set.cards.length).keys()].sort(
        () => Math.random() - 0.5,
      );
      eventTitle.textContent = set.event;
      eventDate.textContent = set.date;
      setSlotText(causeText, "", false);
      setSlotText(consequenceText, "", false);
      [causeSlot, consequenceSlot].forEach((slot) => {
        slot.classList.remove(
          "is-active",
          "is-correct",
          "is-wrong",
          "causality-slot--filled",
        );
      });
      feedbackEl.textContent = "";
      feedbackEl.className = "causality-feedback";
      checkBtn.style.display = "inline-flex";
      nextBtn.style.display = "inline-flex";
      scoreEl.textContent = "Собрано цепочек: " + chains;
      renderCards();
    }

    function handleCard(position) {
      if (locked) return;
      const set = CAUSALITY_SETS[currentIndex];
      const card = set.cards[order[position]];
      const isPlaced =
        causeCardIndex === position || consequenceCardIndex === position;
      if (isPlaced) {
        if (causeCardIndex === position) {
          causeCardIndex = null;
          setSlotText(causeText, "", false);
        } else {
          consequenceCardIndex = null;
          setSlotText(consequenceText, "", false);
        }
        activeSlot = null;
        refreshSlotRing();
        markUsedCards();
        return;
      }
      const target =
        activeSlot ||
        (causeCardIndex === null
          ? "cause"
          : consequenceCardIndex === null
            ? "consequence"
            : null);
      if (target === "cause") {
        causeCardIndex = position;
        setSlotText(causeText, card.text, true);
      } else if (target === "consequence") {
        consequenceCardIndex = position;
        setSlotText(consequenceText, card.text, true);
      }
      activeSlot = null;
      refreshSlotRing();
      markUsedCards();
    }

    [causeSlot, consequenceSlot].forEach((slot) => {
      slot.addEventListener("click", () => {
        if (locked) return;
        const name = slot.dataset.slot;
        const empty =
          name === "cause"
            ? causeCardIndex === null
            : consequenceCardIndex === null;
        if (empty) {
          activeSlot = activeSlot === name ? null : name;
          refreshSlotRing();
        }
      });
    });

    panel.addEventListener("click", (event) => {
      const clear = event.target.closest(".causality-slot-clear");
      if (!clear || locked) return;
      event.stopPropagation();
      const slot = clear.closest(".causality-slot");
      const name = slot.dataset.slot;
      if (name === "cause" && causeCardIndex !== null) {
        causeCardIndex = null;
        setSlotText(causeText, "", false);
      }
      if (name === "consequence" && consequenceCardIndex !== null) {
        consequenceCardIndex = null;
        setSlotText(consequenceText, "", false);
      }
      activeSlot = null;
      refreshSlotRing();
      markUsedCards();
    });

    checkBtn.addEventListener("click", () => {
      if (locked) return;
      locked = true;
      const set = CAUSALITY_SETS[currentIndex];
      const causeCard =
        causeCardIndex !== null ? set.cards[order[causeCardIndex]] : null;
      const consequenceCard =
        consequenceCardIndex !== null
          ? set.cards[order[consequenceCardIndex]]
          : null;
      const ok =
        causeCard &&
        consequenceCard &&
        order[causeCardIndex] === set.causeIndex &&
        order[consequenceCardIndex] === set.consequenceIndex;
      [causeSlot, consequenceSlot].forEach((slot) => {
        slot.classList.remove("is-correct", "is-wrong");
        slot.classList.add(ok ? "is-correct" : "is-wrong");
      });
      markUsedCards();
      checkBtn.style.display = "none";
      if (ok) {
        chains += 1;
        try {
          localStorage.setItem("causalityChains", String(chains));
        } catch (error) {
          // локальное хранилище недоступно — счётчик только на время сессии
        }
        scoreEl.textContent = "Собрано цепочек: " + chains;
        feedbackEl.className = "causality-feedback is-success";
        feedbackEl.innerHTML =
          "<strong>Цепочка собрана верно.</strong> " + set.commentOk;
      } else {
        feedbackEl.className = "causality-feedback is-error";
        feedbackEl.innerHTML =
          "<strong>В цепочке допущена логическая ошибка.</strong> " +
          set.commentError;
      }
    });

    nextBtn.addEventListener("click", () => {
      currentIndex = (currentIndex + 1) % CAUSALITY_SETS.length;
      render();
    });

    render();
  }

  function setupWorkbookBlock() {
    "use strict";

    const stage = document.querySelector(".mock-stage");
    const cover = document.querySelector("[data-workbook-cover]");
    const baseRotateY = -10;
    const maxTilt = 14;

    if (stage && cover) {
      stage.addEventListener("mousemove", (event) => {
        const rect = stage.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        cover.style.transform = `translate(-50%, -50%) rotateY(${baseRotateY + x * maxTilt}deg) rotateX(${-y * maxTilt}deg)`;
      });
      stage.addEventListener("mouseleave", () => {
        cover.style.transform = `translate(-50%, -50%) rotateY(${baseRotateY}deg) rotateX(0deg)`;
      });
    }

    const tabs = [...document.querySelectorAll(".preview-tab")];
    const frame = document.getElementById("workbook-frame");
    if (!tabs.length || !frame) return;

    const previewContent = {
      schemes: `
        <div class="preview-page-head">Схемы и даты</div>
        <h3>Рюриковичи: от Олега до Фёдора</h3>
        <p>Цепочка правителей с годами правления и ключевыми событиями. Даты, причины и последствия собраны в одну схему — лишнее вынесено на поля.</p>
        <svg class="scheme-timeline" viewBox="0 0 540 150" aria-hidden="true">
          <line x1="36" y1="92" x2="504" y2="92" stroke="var(--ink)" stroke-width="2" />
          <polyline points="36,88 36,96 164,88 164,96 300,88 300,96 404,88 404,96 504,88 504,96" fill="none" stroke="var(--ink)" stroke-width="1.4" />
          <text x="36" y="120" font-size="10" fill="var(--muted)" text-anchor="start">862 · Рюрик</text>
          <text x="164" y="120" font-size="10" fill="var(--muted)" text-anchor="middle">988 · Крещение Руси</text>
          <text x="300" y="120" font-size="10" fill="var(--muted)" text-anchor="middle">1240 · Невская битва</text>
          <text x="404" y="120" font-size="10" fill="var(--muted)" text-anchor="middle">1480 · Стояние на Угре</text>
          <text x="504" y="120" font-size="10" fill="var(--muted)" text-anchor="end">1598 · Конец династии</text>
        </svg>
        <p class="scheme-note">Каждый период дополнён картой с изменением границ государства.</p>`,
      maps: `
        <div class="preview-page-head">Разбор карт</div>
        <h3>Карта сражений XIII–XX веков</h3>
        <p>Маршруты войск, ключевые точки и ловушки в формулировках ФИПИ — где именно произошло событие и кто командовал войсками.</p>
        <svg class="scheme-map" viewBox="0 0 540 190" aria-hidden="true">
          <path d="M28 122 L512 122 L512 176 L28 176 Z" fill="#e9e3d1" stroke="var(--ink)" stroke-width="1" />
          <circle cx="86" cy="138" r="7" fill="var(--rust)" />
          <text x="86" y="162" font-size="9.5" fill="var(--ink)" text-anchor="middle">НЕВА · 1240</text>
          <circle cx="236" cy="104" r="7" fill="var(--rust)" />
          <text x="236" y="128" font-size="9.5" fill="var(--ink)" text-anchor="middle">КУЛИКОВО · 1380</text>
          <circle cx="344" cy="146" r="7" fill="var(--rust)" />
          <text x="344" y="170" font-size="9.5" fill="var(--ink)" text-anchor="middle">ПОЛТАВА · 1709</text>
          <circle cx="438" cy="118" r="7" fill="var(--rust)" />
          <text x="438" y="142" font-size="9.5" fill="var(--ink)" text-anchor="middle">БОРОДИНО · 1812</text>
          <path d="M86 138 Q200 116 236 104 T344 146 T438 118" fill="none" stroke="var(--gold)" stroke-width="1.6" stroke-dasharray="5 5" />
        </svg>
        <p class="scheme-note">В тетради — восемь схем кампаний с разбором типичных ошибок на карте ЕГЭ.</p>`,
      culture: `
        <div class="preview-page-head">Ловушки культуры</div>
        <h3>Памятники, стили и ловушки ФИПИ</h3>
        <p>Автор, стиль, век — и формулировки, на которых легко ошибиться. Разбор с подсказками по векам.</p>
        <div class="culture-list">
          <div class="culture-item"><strong>Собор Святой Софии в Киеве</strong><span>XI век · византийская традиция — ловушка: не западноевропейский романский стиль</span></div>
          <div class="culture-item"><strong>Собор Василия Блаженного</strong><span>XVI век · шатровый стиль — ловушка: не белый камень, а кирпич</span></div>
          <div class="culture-item"><strong>Церковь Вознесения в Коломенском</strong><span>XVI век · первый шатровый храм — ловушка: не архитектор Кремля</span></div>
        </div>
        <p class="scheme-note">Каждая ловушка разобрана с примером реальной формулировки из варианта ФИПИ.</p>`,
    };

    const spread = (html) => `
      <div class="preview-spread">
        <div class="preview-page preview-page--left">
          <div class="preview-page-head">Заметки</div>
          <div class="preview-page-body">Поля для заметок, дат и пометок репетитора.</div>
        </div>
        <div class="preview-page preview-page--right">${html}</div>
      </div>`;

    function show(key) {
      tabs.forEach((tab) => {
        const active = tab.dataset.preview === key;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", String(active));
      });
      frame.innerHTML = spread(previewContent[key]);
    }

    tabs.forEach((tab) =>
      tab.addEventListener("click", () => show(tab.dataset.preview)),
    );
    show(tabs[0].dataset.preview);
  }

  /* =========================================================
   Тренажёр 1: «Угадай эпоху по фрагменту» (работа с источником)
   ========================================================= */
  function setupSourceTrainer() {
    const panel = $("#trainer-source");
    if (!panel) return;

    const docInner = $("#source-doc-inner");
    const questionEl = $("#source-question");
    const optionsEl = $("#source-options");
    const feedbackEl = $("#source-feedback");
    const markersEl = $("#source-markers");
    const scoreEl = $("#source-score");
    const nextBtn = $("#source-next");
    const tabs = $$(".trainers-tab");
    const chronologyPanel = $("#trainer-chronology");

    const excerpts = data.trainers.sourceExcerpts;
    let currentIndex = 0;
    let score = 0;
    let answered = false;

    function render() {
      answered = false;
      const item = excerpts[currentIndex];
      docInner.textContent = item.text;
      questionEl.textContent =
        "К какой эпохе, правителю и документу относится этот источник?";
      optionsEl.innerHTML = item.options
        .map(
          (opt, i) =>
            `<button class="source-option" type="button" data-answer="${i}">${opt}</button>`,
        )
        .join("");
      feedbackEl.textContent = "";
      feedbackEl.className = "source-feedback";
      markersEl.innerHTML = "";
      nextBtn.style.display = "none";
      scoreEl.textContent = "Правильно: " + score;

      $$(".source-option", optionsEl).forEach((button) => {
        button.addEventListener("click", () =>
          handleAnswer(button, Number(button.dataset.answer), item),
        );
      });
    }

    function handleAnswer(button, selectedIndex, item) {
      if (answered) return;
      answered = true;
      const correct = selectedIndex === item.correctIndex;

      $$(".source-option", optionsEl).forEach((btn, i) => {
        btn.disabled = true;
        if (i === item.correctIndex) btn.classList.add("is-correct");
        else if (i === selectedIndex) btn.classList.add("is-wrong");
      });

      if (correct) score += 1;
      scoreEl.textContent = "Правильно: " + score;

      feedbackEl.className =
        "source-feedback " + (correct ? "is-success" : "is-error");
      feedbackEl.innerHTML =
        "<strong>" +
        (correct ? "Верно!" : "Ответ неверный.") +
        "</strong> " +
        item.explanation;

      const text = docInner.textContent;
      let highlighted = text;
      item.markers.forEach((marker) => {
        const regex = new RegExp(
          marker.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
          "gi",
        );
        highlighted = highlighted.replace(regex, "<mark>$&</mark>");
      });
      docInner.innerHTML = highlighted;

      markersEl.innerHTML =
        "<strong>Слова-маркеры:</strong> " +
        item.markers
          .map((m) => '<span class="marker-tag">' + m + "</span>")
          .join("");

      nextBtn.style.display = "inline-flex";
      nextBtn.onclick = () => {
        currentIndex = (currentIndex + 1) % excerpts.length;
        render();
      };
    }

    render();
  }

  function setupChronologyTrainer() {
    const panel = $("#trainer-chronology");
    if (!panel) return;
    const board = $("#chronology-board");
    const setLabel = $("#chronology-set-label");
    const feedbackEl = $("#chronology-feedback");
    const datesEl = $("#chronology-dates");
    const shuffleBtn = $("#chronology-shuffle");
    const checkBtn = $("#chronology-check");
    const tabs = $$(".trainers-tab");
    const sourcePanel = $("#trainer-source");
    const causalityPanel = $("#trainer-causality");
    const sets = data.trainers.chronologicalSets;
    let events = [];
    function shuffle(array) {
      const a = [...array];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    }
    function render() {
      const set = sets[0];
      setLabel.textContent = set.label;
      events = shuffle(set.events);
      board.innerHTML = "";
      feedbackEl.textContent = "";
      datesEl.innerHTML = "";
      events.forEach((ev, index) => {
        const card = document.createElement("div");
        card.className = "chronology-card";
        card.dataset.id = ev.id;
        card.dataset.order = ev.order;
        card.dataset.index = index;
        card.draggable = true;
        const typeClass = ev.type === "всеобщая" ? "world" : "";
        card.innerHTML =
          '<span class="chronology-move-btn" data-move="up" aria-label="Поднять карту выше">&#8593;</span>' +
          '<div><div class="chronology-title">' +
          ev.title +
          "</div></div>" +
          '<span class="chronology-type ' +
          typeClass +
          '">' +
          ev.type +
          "</span>" +
          '<span class="chronology-move-btn" data-move="down" aria-label="Опустить карту ниже">&#8595;</span>';
        card.addEventListener("dragstart", (e) => {
          card.classList.add("is-dragging");
          e.dataTransfer.effectAllowed = "move";
          e.dataTransfer.setData("text/plain", index);
        });
        card.addEventListener("dragend", () => {
          card.classList.remove("is-dragging");
        });
        const upBtn = card.querySelector('[data-move="up"]');
        const downBtn = card.querySelector('[data-move="down"]');
        upBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          moveCard(index, index - 1);
        });
        downBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          moveCard(index, index + 1);
        });
        board.appendChild(card);
      });
      board.addEventListener("dragover", (e) => {
        e.preventDefault();
        const afterElement = getDragAfterElement(board, e.clientY);
        const dragging = board.querySelector(".chronology-card.is-dragging");
        if (afterElement == null) {
          board.appendChild(dragging);
        } else {
          board.insertBefore(dragging, afterElement);
        }
      });
    }
    function getDragAfterElement(container, y) {
      const draggableElements = [
        ...container.querySelectorAll(".chronology-card:not(.is-dragging)"),
      ];
      return draggableElements.reduce(
        (closest, child) => {
          const box = child.getBoundingClientRect();
          const offset = y - box.top - box.height / 2;
          if (offset < 0 && offset > closest.offset) {
            return { offset: offset, element: child };
          }
          return closest;
        },
        { offset: Number.NEGATIVE_INFINITY },
      ).element;
    }
    function moveCard(fromIndex, toIndex) {
      if (toIndex < 0 || toIndex >= events.length) return;
      const [moved] = events.splice(fromIndex, 1);
      events.splice(toIndex, 0, moved);
      render();
    }
    checkBtn.addEventListener("click", () => {
      const cards = board.querySelectorAll(".chronology-card");
      let allCorrect = true;
      cards.forEach((card, index) => {
        const eventId = card.dataset.id;
        const event = events.find((e) => e.id === eventId);
        const isCorrect = event.order - 1 === index;
        card.classList.remove("is-correct", "is-wrong");
        if (isCorrect) {
          card.classList.add("is-correct");
        } else {
          card.classList.add("is-wrong");
          allCorrect = false;
        }
      });
      cards.forEach((card) => {
        const event = events.find((e) => e.id === card.dataset.id);
        let dateEl = card.querySelector(".chronology-date");
        if (!dateEl) {
          dateEl = document.createElement("div");
          dateEl.className = "chronology-date";
          card.querySelector("div").appendChild(dateEl);
        }
        dateEl.textContent = event.date;
      });
      datesEl.innerHTML = events
        .map(
          (ev) =>
            '<div class="chronology-date-row"><span class="date-event">' +
            ev.title +
            '</span><span class="date-value">' +
            ev.date +
            "</span></div>",
        )
        .join("");
      if (allCorrect) {
        feedbackEl.className = "chronology-feedback is-success";
        feedbackEl.textContent = "Отлично! Порядок событий верный.";
      } else {
        feedbackEl.className = "chronology-feedback is-error";
        feedbackEl.textContent =
          "Некоторые карточки стоят не на своих местах. Попробуй ещё раз.";
      }
    });
    shuffleBtn.addEventListener("click", () => {
      render();
      feedbackEl.textContent = "";
      datesEl.innerHTML = "";
      board.querySelectorAll(".chronology-card").forEach((c) => {
        c.classList.remove("is-correct", "is-wrong");
      });
    });
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const trainer = tab.dataset.trainer;
        tabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle("is-active", active);
          t.setAttribute("aria-selected", String(active));
        });
        sourcePanel.classList.toggle("hidden", trainer !== "source");
        panel.classList.toggle("hidden", trainer !== "chronology");
        causalityPanel.classList.toggle("hidden", trainer !== "causality");
        if (trainer === "chronology") render();
      });
    });
    render();
  }
})();
