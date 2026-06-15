const criteria = [
  {
    id: "value",
    title: "Ключевые атрибуты ценности",
    note: "Зафиксированы ли подлинные изображения, ландшафтный контекст, научная интерпретация и связь с локальной идентичностью.",
    recommend: "Сформировать паспорт ключевых атрибутов: подлинник, ландшафт, научная база, локальная память, уязвимые элементы и формы музейного представления."
  },
  {
    id: "protection",
    title: "Охрана и режим доступа",
    note: "Есть ли мониторинг, управление потоком, правила поведения, объяснение ограничений и защита от антропогенного воздействия.",
    recommend: "Разделить доступ к оригиналу и доступ к интерпретации: усилить навигацию, правила поведения, мониторинг состояния и объяснение причин ограничений."
  },
  {
    id: "exposition",
    title: "Экспозиционно-выставочная репрезентация",
    note: "Понятно ли посетителю, где оригинал, где копия, где реконструкция и как объект связан с местом.",
    recommend: "Перестроить экспозиционный рассказ вокруг связи изображения, ландшафта и исследования; отдельно маркировать копии, цифровые модели и гипотезы."
  },
  {
    id: "education",
    title: "Культурно-образовательная деятельность",
    note: "Есть ли экскурсии, мастер-классы, арт-медиация, программы для школ, партиципаторные форматы и события, связанные с памятником.",
    recommend: "Разработать линейку КОД: экскурсионный сценарий, мастер-класс, медиативный маршрут и программу участия для школьников или местного сообщества."
  },
  {
    id: "digital",
    title: "Цифровые технологии",
    note: "Используются ли 3D-модели, VR/AR, цифровое усиление изображений, интерактивные карты, нейросетевые помощники или онлайн-архивы.",
    recommend: "Внедрять цифровые инструменты от задачи: 3D для фиксации, VR для закрытого объекта, DStretch для слабых изображений, ИИ только на проверенной базе знаний."
  },
  {
    id: "media",
    title: "Медиа-коммуникация",
    note: "Насколько музей регулярно отражает памятник в соцсетях, работает с отзывами, UGC, короткими видео и публичным образом наследия.",
    recommend: "Запустить регулярную коммуникационную рубрику: один мотив, один вопрос охраны, один фрагмент исследования, один ответ на частый посетительский миф."
  },
  {
    id: "experience",
    title: "Посетительский опыт",
    note: "Оценивается не только содержание, но и дорога, билет, навигация, экскурсовод, понятность правил, комфорт и эмоциональный результат.",
    recommend: "Создать цикл оценки посетительского опыта: короткая анкета после посещения, анализ отзывов, учет жалоб по навигации, цене, доступности и понятности."
  }
];

const factors = [
  "Туристическая нагрузка",
  "Ограниченный доступ к оригиналу",
  "Недостаток навигации",
  "Слабая цифровая представленность",
  "Нехватка научного объяснения",
  "Событийная перегрузка территории",
  "Недостаточная работа с отзывами",
  "Слабое участие местного сообщества"
];

const state = {
  passport: {
    objectName: "",
    museumName: "",
    objectType: "пещера",
    accessType: "открыт",
    passportComment: ""
  },
  criteria: Object.fromEntries(criteria.map((item) => [item.id, { score: 0, evidence: "", comment: "" }])),
  factors: factors.map((name) => ({
    name,
    relevant: "нет",
    impact: "нейтральное",
    character: "потенциальное",
    source: "внутренний",
    trend: "стабильно",
    comment: ""
  }))
};

const saved = localStorage.getItem("rockArtAssessment");
if (saved) {
  try {
    const parsed = JSON.parse(saved);
    Object.assign(state.passport, parsed.passport || {});
    Object.assign(state.criteria, parsed.criteria || {});
    if (Array.isArray(parsed.factors)) {
      state.factors = state.factors.map((factor, index) => ({ ...factor, ...(parsed.factors[index] || {}) }));
    }
  } catch {
    localStorage.removeItem("rockArtAssessment");
  }
}

const $ = (selector) => document.querySelector(selector);

function save() {
  localStorage.setItem("rockArtAssessment", JSON.stringify(state));
}

function createRating(item) {
  const wrapper = document.createElement("div");
  wrapper.className = "rating";
  for (let value = 0; value <= 4; value += 1) {
    const input = document.createElement("input");
    input.type = "radio";
    input.name = `score-${item.id}`;
    input.id = `score-${item.id}-${value}`;
    input.value = value;
    input.checked = Number(state.criteria[item.id].score) === value;
    input.addEventListener("change", () => {
      state.criteria[item.id].score = value;
      save();
      updateSummary();
    });

    const label = document.createElement("label");
    label.htmlFor = input.id;
    label.textContent = value;
    wrapper.append(input, label);
  }
  return wrapper;
}

function renderCriteria() {
  const list = $("#criteriaList");
  list.innerHTML = "";
  criteria.forEach((item, index) => {
    const card = document.createElement("article");
    card.className = "criterion";
    card.innerHTML = `
      <div class="criterion-head">
        <div>
          <div class="criterion-title">
            <span>${String(index + 1).padStart(2, "0")}</span>
            <h3>${item.title}</h3>
          </div>
          <p class="criterion-note">${item.note}</p>
        </div>
      </div>
      <div class="criterion-body">
        <label>
          Основание оценки
          <textarea data-field="evidence" data-id="${item.id}" placeholder="Какие материалы, наблюдения или данные подтверждают оценку">${escapeHtml(state.criteria[item.id].evidence)}</textarea>
        </label>
        <label>
          Комментарий / проблема
          <textarea data-field="comment" data-id="${item.id}" placeholder="Что работает, что требует улучшения">${escapeHtml(state.criteria[item.id].comment)}</textarea>
        </label>
      </div>
    `;
    card.querySelector(".criterion-head").append(createRating(item));
    list.append(card);
  });

  list.querySelectorAll("textarea").forEach((textarea) => {
    textarea.addEventListener("input", () => {
      state.criteria[textarea.dataset.id][textarea.dataset.field] = textarea.value;
      save();
      updateSummary();
    });
  });
}

function renderFactors() {
  const rows = $("#factorRows");
  rows.innerHTML = "";
  state.factors.forEach((factor, index) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td><b>${factor.name}</b></td>
      <td>${select(index, "relevant", ["нет", "да"])}</td>
      <td>${select(index, "impact", ["положительное", "нейтральное", "отрицательное"])}</td>
      <td>${select(index, "character", ["текущее", "потенциальное"])}</td>
      <td>${select(index, "source", ["внутренний", "внешний", "смешанный"])}</td>
      <td>${select(index, "trend", ["снижается", "стабильно", "усиливается"])}</td>
      <td><input data-factor="${index}" data-field="comment" type="text" value="${escapeHtml(factor.comment)}" placeholder="Краткое пояснение" /></td>
    `;
    rows.append(row);
  });

  rows.querySelectorAll("select, input").forEach((control) => {
    control.addEventListener("input", () => {
      state.factors[Number(control.dataset.factor)][control.dataset.field] = control.value;
      save();
      updateSummary();
    });
  });
}

function select(index, field, options) {
  const current = state.factors[index][field];
  const opts = options
    .map((option) => `<option ${option === current ? "selected" : ""}>${option}</option>`)
    .join("");
  return `<select data-factor="${index}" data-field="${field}">${opts}</select>`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function getAverage() {
  const values = criteria.map((item) => Number(state.criteria[item.id].score));
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function getProfile(avg) {
  const low = criteria.filter((item) => Number(state.criteria[item.id].score) <= 1);
  const high = criteria.filter((item) => Number(state.criteria[item.id].score) >= 3);
  if (avg >= 3.25) {
    return {
      title: "Комплексный и сбалансированный профиль",
      text: "Актуализация развита системно: музей соединяет охрану, интерпретацию, образование, цифровые инструменты и коммуникацию."
    };
  }
  if (avg >= 2.4) {
    return {
      title: "Развитый, но неравномерный профиль",
      text: `Сильные блоки: ${joinTitles(high)}. Требуют внимания: ${joinTitles(low)}.`
    };
  }
  if (avg >= 1.4) {
    return {
      title: "Фрагментарная актуализация",
      text: "Есть отдельные практики, но они пока не складываются в комплексную систему."
    };
  }
  return {
    title: "Начальный уровень актуализации",
    text: "Основные направления требуют первичной разработки: охрана, интерпретация, КОД, цифровая представленность и коммуникация."
  };
}

function joinTitles(items) {
  return items.length ? items.map((item) => item.title.toLowerCase()).join(", ") : "не выявлены";
}

function buildRecommendations() {
  const recs = [];
  criteria.forEach((item) => {
    const score = Number(state.criteria[item.id].score);
    if (score <= 1) {
      recs.push({ priority: "high", title: item.title, text: item.recommend });
    } else if (score === 2) {
      recs.push({ priority: "medium", title: item.title, text: `Систематизировать уже существующие элементы. ${item.recommend}` });
    }
  });

  state.factors
    .filter((factor) => factor.relevant === "да" && factor.impact === "отрицательное")
    .forEach((factor) => {
      recs.push({
        priority: factor.trend === "усиливается" ? "high" : "medium",
        title: factor.name,
        text: `Фактор отмечен как отрицательный и ${factor.character}. Требуется управленческая мера: определить ответственного, срок и способ мониторинга.`
      });
    });

  if (!recs.length) {
    recs.push({
      priority: "low",
      title: "Поддерживающий режим",
      text: "Критических дефицитов не выявлено. Рекомендуется закрепить мониторинг и ежегодно повторять оценку."
    });
  }
  return recs;
}

function renderRecommendations() {
  const list = $("#recommendationList");
  const labels = { high: "Высокий", medium: "Средний", low: "Низкий" };
  list.innerHTML = buildRecommendations()
    .map(
      (rec) => `
        <article class="recommendation">
          <span class="priority ${rec.priority}">${labels[rec.priority]}</span>
          <div>
            <h3>${rec.title}</h3>
            <p>${rec.text}</p>
          </div>
        </article>
      `
    )
    .join("");
}

function renderReport(avg, profile) {
  const low = criteria.filter((item) => Number(state.criteria[item.id].score) <= 1);
  const high = criteria.filter((item) => Number(state.criteria[item.id].score) >= 3);
  const negative = state.factors.filter((factor) => factor.relevant === "да" && factor.impact === "отрицательное");
  $("#reportText").innerHTML = `
    <h3>Паспорт</h3>
    <p><b>Объект:</b> ${escapeHtml(state.passport.objectName || "не указан")}.</p>
    <p><b>Учреждение:</b> ${escapeHtml(state.passport.museumName || "не указано")}.</p>
    <p><b>Тип объекта:</b> ${state.passport.objectType}. <b>Доступ:</b> ${state.passport.accessType}.</p>
    <p>${escapeHtml(state.passport.passportComment || "Дополнительный комментарий не заполнен.")}</p>
    <h3>Итоговая оценка</h3>
    <p>Средняя оценка составляет <b>${avg.toFixed(1)} из 4</b>. Профиль: <b>${profile.title}</b>. ${profile.text}</p>
    <h3>Сильные стороны</h3>
    <p>${high.length ? joinTitles(high) : "Сильные направления пока не выявлены."}</p>
    <h3>Дефициты</h3>
    <p>${low.length ? joinTitles(low) : "Критические дефициты по шкале 0–1 не выявлены."}</p>
    <h3>Отрицательные факторы</h3>
    <p>${negative.length ? negative.map((factor) => `${factor.name} (${factor.trend})`).join("; ") : "Отрицательные актуальные факторы не отмечены."}</p>
  `;
}

function updateSummary() {
  const avg = getAverage();
  const profile = getProfile(avg);
  $("#overallScore").textContent = avg.toFixed(1);
  document.documentElement.style.setProperty("--score-angle", `${(avg / 4) * 360}deg`);
  $("#profileTitle").textContent = profile.title;
  $("#profileText").textContent = profile.text;
  renderRecommendations();
  renderReport(avg, profile);
}

function bindPassport() {
  Object.keys(state.passport).forEach((key) => {
    const input = $(`#${key}`);
    input.value = state.passport[key];
    input.addEventListener("input", () => {
      state.passport[key] = input.value;
      save();
      updateSummary();
    });
  });
}

function bindTabs() {
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach((item) => item.classList.remove("active"));
      document.querySelectorAll(".tab-panel").forEach((item) => item.classList.remove("active"));
      tab.classList.add("active");
      $(`#${tab.dataset.tab}`).classList.add("active");
    });
  });
}

function bindActions() {
  $("#printBtn").addEventListener("click", () => window.print());
  $("#resetBtn").addEventListener("click", () => {
    if (!confirm("Очистить все заполненные данные?")) return;
    localStorage.removeItem("rockArtAssessment");
    window.location.reload();
  });
  $("#exportBtn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "rock-art-assessment.json";
    link.click();
    URL.revokeObjectURL(link.href);
  });
}

bindPassport();
bindTabs();
bindActions();
renderCriteria();
renderFactors();
updateSummary();
