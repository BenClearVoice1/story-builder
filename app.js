const STORAGE_KEY = "story-builder-v2";

const plotData = [
  { id: "cinderella", answer: "Cinderella", text: "A young person is treated unfairly at home. With unexpected help, they attend an important event that changes their life." },
  { id: "nemo", answer: "Finding Nemo", text: "A parent travels a great distance to find a missing child. A new friend helps the parent overcome dangers along the way." },
  { id: "red", answer: "Little Red Riding Hood", text: "A character is sent on an errand but meets someone dangerous. The dangerous character reaches the destination first and sets a trap." },
  { id: "lion", answer: "The Lion King", text: "A young ruler runs away after a family tragedy. Later, the ruler returns home to confront the person responsible." },
  { id: "toy", answer: "Toy Story", text: "Two rivals become lost far from home. They must overcome their differences and work together to return safely." },
  { id: "odyssey", answer: "The Odyssey", text: "A warrior tries to return home after a long war, but dangers and temptations repeatedly delay the journey." },
  { id: "secret", answer: "The Secret Door Story", text: "A boy ignores a warning and accepts a magical wish. After a terrible tragedy, he gives up his greatest dream to undo the consequence." }
];
const storyTitles = ["", "Finding Nemo", "Little Red Riding Hood", "Cinderella", "The Lion King", "Toy Story", "The Odyssey", "The Secret Door Story"];

const hillData = [
  { stage: "Beginning", prompt: "Who and where?", answer: "Mike finds a mysterious door in his basement." },
  { stage: "Build-up", prompt: "What choice starts the action?", answer: "Mike accepts a wish for basketball fame despite a warning." },
  { stage: "Problem", prompt: "What goes badly wrong?", answer: "Mike discovers that the wish has caused a terrible tragedy." },
  { stage: "Resolution", prompt: "How is the problem solved?", answer: "Mike gives up basketball forever for a wish to return to the past." },
  { stage: "Ending", prompt: "What happens afterwards?", answer: "Mike saves his family and chooses them over basketball fame." }
];
const hillEvents = ["", ...hillData.map(item => item.answer).sort(() => .5 - Math.random())];

const characterData = [
  { event: "Mike accepts the wish even though he receives a warning.", qualities: "reckless, selfish, ambitious and overconfident" },
  { event: "Mike says that he does not care about the unknown consequence.", qualities: "careless, thoughtless and impatient" },
  { event: "Mike discovers the terrible consequence and regrets his choice.", qualities: "guilty, heartbroken and regretful" },
  { event: "Mike agrees to give up basketball forever to save his family.", qualities: "loving, selfless, brave and determined" },
  { event: "Mike returns to the past and chooses to remain with his family.", qualities: "caring, wiser and protective" }
];
const traits = characterData.map(item => item.qualities);

const showData = [
  { title: "The character is selfish", answer: "b", a: "Mike was selfish.", b: "Mike shrugged at the warning. “I don’t care what happens. I just want to be famous.”" },
  { title: "The character is shocked", answer: "a", a: "Mike stared at the message. His phone slipped from his hand and struck the floor.", b: "Mike was shocked by the news." },
  { title: "The character feels guilty", answer: "a", a: "“This is my fault,” Mike whispered, covering his face with his hands.", b: "Mike felt very guilty about his decision." },
  { title: "The character loves his family", answer: "b", a: "Mike loved his family more than basketball.", b: "“Take basketball away,” Mike said. “Just let me see my family again.”" },
  { title: "The character has changed", answer: "a", a: "A basketball bounced across the pavement, but Mike did not follow it. He turned towards his family and took their hands.", b: "Mike had become a better and wiser person." }
];

const zoomData = [
  { text: "At the end of a quiet street, Mike’s house stood beneath a dark evening sky.", answer: "Zoom out" },
  { text: "The basement was colder than the rest of the house.", answer: "Zoom out" },
  { text: "Mike pulled an old cardboard box away from the wall.", answer: "Zoom in" },
  { text: "A narrow wooden door was hidden behind it.", answer: "Zoom in" },
  { text: "The brass handle felt strangely warm beneath Mike’s fingers.", answer: "Zoom in" }
];

const tensionSentences = [
  "Mike slowly crossed the basement, listening to the pipes groan behind the walls.",
  "The warm handle began to turn beneath his fingers.",
  "Mike pulled back.",
  "Someone knocked."
];

const defaultState = () => ({
  current: 0,
  plots: {}, hill: {}, traits: characterData.map(() => ""), show: {}, zoom: {},
  tensionVersion: "", tensionOrder: [...tensionSentences].sort(() => .5 - Math.random()),
  complete: {}
});

let state;
try { state = { ...defaultState(), ...JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") }; }
catch { state = defaultState(); }
if (!Array.isArray(state.tensionOrder) || state.tensionOrder.length !== tensionSentences.length) state.tensionOrder = [...tensionSentences];

const screens = [...document.querySelectorAll(".screen")];
const save = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
const escapeHtml = value => value.replace(/[&<>'"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"}[c]));

function selectOptions(options, selected, placeholder = "Choose one") {
  return options.map((option, i) => `<option value="${escapeHtml(option)}" ${option === selected ? "selected" : ""}>${i === 0 ? placeholder : escapeHtml(option)}</option>`).join("");
}

function renderPlots() {
  document.querySelector("#plotMatches").innerHTML = plotData.map(item => `
    <div class="match-card" data-plot-card="${item.id}">
      <p>${item.text}</p>
      <label><span class="sr-only">Choose a story</span><select data-plot="${item.id}">${selectOptions(storyTitles, state.plots[item.id])}</select></label>
    </div>`).join("");
  document.querySelectorAll("[data-plot]").forEach(el => el.addEventListener("change", e => { state.plots[e.target.dataset.plot] = e.target.value; save(); }));
}

function renderHill() {
  document.querySelector("#hillMatches").innerHTML = hillData.map((item, i) => `
    <div class="hill-card" data-hill-card="${i}">
      <h3>${item.stage}</h3><p>${item.prompt}</p>
      <select data-hill="${i}" aria-label="Choose the event for ${item.stage}">${selectOptions(hillEvents, state.hill[i], "Choose an event")}</select>
    </div>`).join("");
  document.querySelectorAll("[data-hill]").forEach(el => el.addEventListener("change", e => { state.hill[e.target.dataset.hill] = e.target.value; save(); }));
}

let selectedTrait = "";
function renderTraits() {
  const used = state.traits.filter(Boolean);
  document.querySelector("#traitBank").innerHTML = traits.map(trait => `<button type="button" class="trait ${used.includes(trait) ? "used" : ""} ${selectedTrait === trait ? "selected" : ""}" data-trait="${trait}" ${used.includes(trait) ? "disabled" : ""}>${trait}</button>`).join("");
  document.querySelector("#characterEvents").innerHTML = characterData.map((item, i) => `
    <button type="button" class="event-target" data-event="${i}">
      <span>${item.event}</span>
      <span class="assigned-traits">${state.traits[i] ? `<span>${state.traits[i]}</span>` : "Choose a group of possible qualities"}</span>
    </button>`).join("");
  document.querySelectorAll("[data-trait]").forEach(el => el.addEventListener("click", () => { selectedTrait = el.dataset.trait; renderTraits(); }));
  document.querySelectorAll("[data-event]").forEach(el => el.addEventListener("click", () => {
    const i = Number(el.dataset.event);
    if (selectedTrait && !used.includes(selectedTrait)) state.traits[i] = selectedTrait;
    else if (!selectedTrait && state.traits[i]) state.traits[i] = "";
    selectedTrait = ""; save(); renderTraits();
  }));
}

function renderShow() {
  document.querySelector("#showQuestions").innerHTML = showData.map((item, i) => `
    <fieldset class="question-card" data-show-card="${i}"><legend><h3>${item.title}</h3></legend>
      <div class="choices">
        ${["a","b"].map(letter => `<label class="choice-card"><input type="radio" name="show-${i}" value="${letter}" ${state.show[i] === letter ? "checked" : ""}><span><strong>${letter.toUpperCase()}</strong>${item[letter]}</span></label>`).join("")}
      </div>
    </fieldset>`).join("");
  document.querySelectorAll("input[name^='show-']").forEach(el => el.addEventListener("change", e => { state.show[e.target.name.split("-")[1]] = e.target.value; save(); }));
}

function renderZoom() {
  document.querySelector("#zoomQuestions").innerHTML = zoomData.map((item, i) => `
    <div class="match-card" data-zoom-card="${i}"><p>${item.text}</p>
      <select data-zoom="${i}" aria-label="Choose zoom out or zoom in">${selectOptions(["", "Zoom out", "Zoom in"], state.zoom[i], "Choose a camera shot")}</select>
    </div>`).join("");
  document.querySelectorAll("[data-zoom]").forEach(el => el.addEventListener("change", e => { state.zoom[e.target.dataset.zoom] = e.target.value; save(); }));
}

function renderTension() {
  const chosen = document.querySelector(`input[name="tensionVersion"][value="${state.tensionVersion}"]`); if (chosen) chosen.checked = true;
  document.querySelector("#tensionOrder").innerHTML = state.tensionOrder.map((sentence, i) => `
    <li class="reorder-item"><span>${sentence}</span><span class="move-buttons"><button type="button" data-move="up" data-index="${i}" aria-label="Move sentence up">↑</button><button type="button" data-move="down" data-index="${i}" aria-label="Move sentence down">↓</button></span></li>`).join("");
  document.querySelectorAll("[data-move]").forEach(el => el.addEventListener("click", () => {
    const i = Number(el.dataset.index), next = el.dataset.move === "up" ? i - 1 : i + 1;
    if (next >= 0 && next < state.tensionOrder.length) [state.tensionOrder[i], state.tensionOrder[next]] = [state.tensionOrder[next], state.tensionOrder[i]];
    save(); renderTension();
  }));
}

function markCards(selector, answers, values) {
  let correct = 0;
  document.querySelectorAll(selector).forEach((card, i) => {
    const ok = values[i] === answers[i]; card.classList.toggle("correct", ok); card.classList.toggle("retry", !ok); if (ok) correct++;
  });
  return correct;
}

function setResult(id, success, retryText, successText = "Everything fits. Well done!") {
  const el = document.querySelector(`#${id}Feedback`); el.textContent = success ? successText : retryText; el.className = `feedback ${success ? "success" : "try"}`;
  document.querySelector(`#${id}Success`).classList.toggle("hidden", !success); state.complete[id] = success; save(); updateNav();
}

const checks = {
  plots() {
    const values = plotData.map(item => state.plots[item.id]);
    const count = markCards("[data-plot-card]", plotData.map(i => i.answer), values);
    setResult("plots", count === plotData.length, "A few matches need another look. Find the character’s main problem and journey, then try again.");
  },
  hill() {
    const values = hillData.map((_, i) => state.hill[i]);
    const count = markCards("[data-hill-card]", hillData.map(i => i.answer), values);
    setResult("hill", count === hillData.length, "Some events belong elsewhere on the hill. Ask whether each one starts the action, creates the problem or helps solve it.");
  },
  traits() {
    let correct = 0;
    document.querySelectorAll("[data-event]").forEach((card, i) => { const ok = characterData[i].qualities === state.traits[i]; card.classList.toggle("correct", ok); card.classList.toggle("retry", !ok); if (ok) correct++; });
    setResult("traits", correct === characterData.length, "A few groups need another look. Ask which collection of qualities best fits each choice.", "These are all possible qualities shown by the character’s choices. Well done!");
  },
  show() {
    const values = showData.map((_, i) => state.show[i]);
    const count = markCards("[data-show-card]", showData.map(i => i.answer), values);
    setResult("show", count === showData.length, "Some choices name the feeling directly. Look for actions, reactions or spoken words that give the reader clues.");
  },
  zoom() {
    const values = zoomData.map((_, i) => state.zoom[i]);
    const count = markCards("[data-zoom-card]", zoomData.map(i => i.answer), values);
    setResult("zoom", count === zoomData.length, "Look at the camera. Does each sentence show the wider setting, or focus on one important detail?");
  },
  tension() {
    const versionOk = state.tensionVersion === "b";
    const orderOk = tensionSentences.every((s, i) => state.tensionOrder[i] === s);
    setResult("tension", versionOk && orderOk, "Try beginning with the longest sentence. As the danger gets closer, make each sentence shorter.");
  }
};

document.querySelectorAll("[data-check]").forEach(el => el.addEventListener("click", () => checks[el.dataset.check]()));
document.querySelectorAll("input[name='tensionVersion']").forEach(el => el.addEventListener("change", e => { state.tensionVersion = e.target.value; save(); }));

function showScreen(index) {
  state.current = Math.max(0, Math.min(screens.length - 1, index));
  screens.forEach((screen, i) => screen.classList.toggle("active", i === state.current));
  const labels = ["Welcome", "Hidden plots", "Story Hill", "Character choices", "Tell or show", "Zoom in and out", "Building tension", "Ready to draft"];
  document.querySelector("#stepLabel").textContent = labels[state.current];
  document.querySelector("#progressLabel").textContent = `${state.current + 1} of ${screens.length}`;
  document.querySelector("#progressBar").style.width = `${((state.current + 1) / screens.length) * 100}%`;
  updateNav(); save(); window.scrollTo({ top: 0, behavior: "smooth" });
}

function updateNav() {
  const back = document.querySelector("#backButton"), next = document.querySelector("#nextButton");
  back.style.visibility = state.current === 0 ? "hidden" : "visible";
  next.style.visibility = state.current === screens.length - 1 ? "hidden" : "visible";
  next.textContent = state.current === 0 ? "Begin" : state.current === screens.length - 2 ? "Finish" : "Next";
}

document.querySelector("#backButton").addEventListener("click", () => showScreen(state.current - 1));
document.querySelector("#nextButton").addEventListener("click", () => showScreen(state.current + 1));
const resetDialog = document.querySelector("#resetDialog");
document.querySelector("#resetButton").addEventListener("click", () => resetDialog.showModal());
document.querySelector("#confirmReset").addEventListener("click", () => { localStorage.removeItem(STORAGE_KEY); location.reload(); });

renderPlots(); renderHill(); renderTraits(); renderShow(); renderZoom(); renderTension(); showScreen(state.current);
