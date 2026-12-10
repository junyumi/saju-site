(() => {
  "use strict";

  const { elements, validateDate, read } = window.WolryeongCalendar;
  const get = id => document.getElementById(id);
  const form = get("birth-form");
  const fields = Object.fromEntries(["year", "month", "day", "hour", "minute"].map(id => [id, get(id)]));
  const unknown = get("unknown");
  const results = get("results");
  const error = get("form-error");
  const resultTitle = get("results-title");
  const descriptions = [
    ["연주", "태어난 해"], ["월주", "태어난 달"], ["일주", "태어난 날"], ["시주", "태어난 시간"]
  ];

  function setTimeAvailability() {
    for (const field of [fields.hour, fields.minute]) {
      field.disabled = unknown.checked;
      field.required = !unknown.checked;
    }
  }

  function clearError() {
    for (const field of Object.values(fields)) {
      field.removeAttribute("aria-invalid");
      field.removeAttribute("aria-describedby");
    }
    error.hidden = true;
    error.textContent = "";
  }

  function showError(field, message) {
    field.setAttribute("aria-invalid", "true");
    field.setAttribute("aria-describedby", "form-error");
    error.textContent = message;
    error.hidden = false;
    field.focus();
  }

  function readNumber(field) {
    return /^\d+$/.test(field.value) ? Number(field.value) : NaN;
  }

  function buildPillar(pair, index) {
    const item = get("pillar-template").content.firstElementChild.cloneNode(true);
    const [title, subtitle] = descriptions[index];
    item.querySelector("h3").textContent = title;
    item.querySelector("p").textContent = subtitle;
    const characters = item.querySelector(".pillar-characters");
    if (!pair) {
      characters.textContent = index === 3 ? "시간 미입력" : "시간 확인 필요";
      return item;
    }
    for (const letter of pair) {
      const character = document.createElement("span");
      character.classList.add("character", letter.key);
      const hanja = document.createElement("b");
      hanja.lang = "zh";
      hanja.textContent = letter.hanja;
      const detail = document.createElement("small");
      detail.textContent = letter.name + " · " + elements.find(element => element.key === letter.key).name;
      character.append(hanja, detail);
      characters.append(character);
    }
    return item;
  }

  function buildChartRow(element, count, total) {
    const row = document.createElement("div");
    row.classList.add("chart-row", element.key);
    const name = document.createElement("span");
    name.textContent = element.name + " " + element.hanja;
    const track = document.createElement("span");
    track.className = "chart-track";
    track.setAttribute("aria-hidden", "true");
    const fill = document.createElement("span");
    fill.className = "chart-fill";
    fill.style.width = (count / total * 100) + "%";
    track.append(fill);
    const number = document.createElement("span");
    number.textContent = count.toString();
    row.append(name, track, number);
    return row;
  }

  function renderResult(data, sample) {
    const profile = read(data);
    const pad = value => String(value).padStart(2, "0");
    const time = data.hour === null ? "시간 미입력" : pad(data.hour) + ":" + pad(data.minute);
    resultTitle.textContent = sample ? "예시 사주 원국" : "나의 사주 원국";
    get("result-date").textContent = data.year + "년 " + data.month + "월 " + data.day + "일 · " + time + " · 한국 표준시";
    const boundaryNote = get("boundary-note");
    boundaryNote.hidden = !profile.boundary;
    boundaryNote.textContent = data.hour === null
      ? "태어난 날이 절기 경계에 가까워 시간이 없으면 일부 기둥을 확정하기 어렵습니다."
      : "입력한 시각이 절기 경계에 가깝습니다. 절기 시각의 근사 오차로 연주나 월주가 달라질 수 있습니다.";
    get("pillars").replaceChildren(...profile.pillars.map(buildPillar));
    get("count-description").textContent = "표시된 " + profile.numberOfLetters + "글자의 대표 오행을 세었습니다.";
    get("element-chart").replaceChildren(...elements.map(element => buildChartRow(element, profile.counts[element.key], profile.numberOfLetters)));
    const stem = profile.reading;
    get("reading-symbol").textContent = stem.hanja + "(" + stem.name + ") · " + stem.title;
    get("reading-content").textContent = "전통 사주에서 " + stem.name + " 일간은 " + stem.reading;
    get("reading-question").textContent = stem.question;
    results.hidden = false;
    resultTitle.focus({ preventScroll: true });
    results.scrollIntoView({ block: "start" });
  }

  function calculate(sample = false) {
    clearError();
    const data = {
      year: readNumber(fields.year),
      month: readNumber(fields.month),
      day: readNumber(fields.day),
      hour: unknown.checked ? null : readNumber(fields.hour),
      minute: unknown.checked ? 0 : readNumber(fields.minute)
    };
    const invalidDate = validateDate(data);
    if (invalidDate) {
      const dateErrors = {
        year: "1901년부터 올해까지의 연도를 네 자리 숫자로 입력해 주세요.",
        month: "태어난 달을 1부터 12까지 입력해 주세요.",
        day: "해당 달에 존재하는 날짜를 입력해 주세요.",
        future: "오늘까지의 날짜만 입력할 수 있습니다."
      };
      showError(fields[invalidDate] ?? fields.day, dateErrors[invalidDate]);
      return;
    }
    if (data.hour !== null && (!Number.isInteger(data.hour) || data.hour < 0 || data.hour > 23)) {
      showError(fields.hour, "시간을 0부터 23까지 입력하거나 ‘태어난 시간을 몰라요’를 선택해 주세요.");
      return;
    }
    if (!Number.isInteger(data.minute) || data.minute < 0 || data.minute > 59) {
      showError(fields.minute, "분을 0부터 59까지 입력해 주세요.");
      return;
    }
    renderResult(data, sample);
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    calculate();
  });
  form.addEventListener("input", event => {
    if (event.target === unknown) setTimeAvailability();
    clearError();
    results.hidden = true;
  });
  get("sample").addEventListener("click", () => {
    const sampleValues = { year: "1996", month: "09", day: "18", hour: "08", minute: "30" };
    for (const [key, value] of Object.entries(sampleValues)) fields[key].value = value;
    unknown.checked = false;
    setTimeAvailability();
    calculate(true);
  });
  get("edit-input").addEventListener("click", () => fields.year.focus());
  setTimeAvailability();

  const tabs = Array.from(document.querySelectorAll("[role=tab]"));
  const elementPanel = get("element-info");
  function chooseElement(tab, focus = false) {
    const element = elements.find(candidate => candidate.key === tab.dataset.element);
    for (const candidate of tabs) {
      candidate.setAttribute("aria-selected", String(candidate === tab));
      candidate.tabIndex = candidate === tab ? 0 : -1;
    }
    elementPanel.setAttribute("aria-labelledby", tab.id);
    elementPanel.className = "element-info " + element.key;
    get("element-title").textContent = element.title;
    get("element-description").textContent = element.description;
    if (focus) tab.focus();
  }
  for (const [index, tab] of tabs.entries()) {
    tab.addEventListener("click", () => chooseElement(tab));
    tab.addEventListener("keydown", event => {
      const next = {
        ArrowRight: (index + 1) % tabs.length,
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1
      }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      chooseElement(tabs[next], true);
    });
  }
})();
