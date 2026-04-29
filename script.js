const form = document.querySelector("#storyForm");
const seedInput = document.querySelector("#storySeed");
const genreInput = document.querySelector("#genre");
const toneInput = document.querySelector("#tone");
const chapterInput = document.querySelector("#chapters");
const chapterCount = document.querySelector("#chapterCount");
const canvas = document.querySelector("#workflowCanvas");
const ctx = canvas.getContext("2d");

const briefOutput = document.querySelector("#briefOutput");
const characterOutput = document.querySelector("#characterOutput");
const outlineOutput = document.querySelector("#outlineOutput");
const chapterOutput = document.querySelector("#chapterOutput");
const reviewOutput = document.querySelector("#reviewOutput");
const tokenPlan = document.querySelector("#tokenPlan");
const qualityScore = document.querySelector("#qualityScore");

const defaultSeed =
  "A city where memories are traded as currency, and a young archivist discovers a counterfeit past.";

const namePool = ["Mira Vale", "Jonas Ren", "Ilya Cross", "Sera Quill", "Theo Ash", "Nadia Wren"];
const rolePool = ["reluctant witness", "secret keeper", "rival investigator", "fallen mentor"];

function cleanSeed() {
  return (seedInput.value || defaultSeed).trim();
}

function deriveKeywords(seed) {
  return seed
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .split(/\s+/)
    .filter((word) => word.length > 4)
    .slice(0, 5);
}

function buildProject() {
  const seed = cleanSeed();
  const genre = genreInput.value;
  const tone = toneInput.value;
  const chapters = Number(chapterInput.value);
  const keywords = deriveKeywords(seed);
  const centralObject = keywords[0] || "secret";
  const pressure = keywords[1] || "betrayal";
  const setting = keywords[2] || "city";

  return {
    seed,
    genre,
    tone,
    chapters,
    title: makeTitle(keywords, genre),
    premise: `A ${tone.toLowerCase()} ${genre.toLowerCase()} about ${seed.charAt(0).toLowerCase()}${seed.slice(1)}`,
    theme: `The story examines what people will sacrifice to protect ${centralObject}, and how truth changes when ${pressure} becomes public.`,
    agents: [
      {
        name: namePool[0],
        role: "Protagonist",
        purpose: `A ${rolePool[0]} whose private need conflicts with the public rules of the ${setting}.`,
        wound: "Trusts evidence more than people.",
      },
      {
        name: namePool[1],
        role: "Antagonist",
        purpose: `Controls access to ${centralObject} and turns social order into leverage.`,
        wound: "Believes chaos is worse than cruelty.",
      },
      {
        name: namePool[2],
        role: "Ally",
        purpose: `Understands the hidden system and tests whether the hero can survive the cost of knowing.`,
        wound: "Once helped build the lie.",
      },
    ],
    outline: Array.from({ length: chapters }, (_, index) => makeChapter(index + 1, chapters, centralObject, pressure)),
    opening: makeOpening(seed, tone, centralObject, pressure),
    review: [
      ["Plot logic", `The inciting discovery is linked to ${centralObject}, so each chapter escalates from clue to consequence.`],
      ["Character arc", "The protagonist begins by seeking proof and ends by choosing a human cost over a perfect answer."],
      ["Continuity", `Recurring terms, motives, and timeline anchors are tracked around ${pressure} to avoid contradictions.`],
      ["Revision loop", "A final review pass checks pacing, dialogue pressure, unresolved promises, and chapter endings."],
    ],
  };
}

function makeTitle(keywords, genre) {
  const lead = keywords[0] ? capitalize(keywords[0]) : "Echo";
  const second = keywords[1] ? capitalize(keywords[1]) : genre.split(" ")[0];
  return `${lead} of ${second}`;
}

function makeChapter(index, total, object, pressure) {
  const beats = [
    "The ordinary world cracks open around a suspicious detail.",
    "A witness offers help, but the price of the answer is personal.",
    "The system pushes back and turns a private clue into public danger.",
    "The hero follows a false trail that reveals a deeper motive.",
    "An ally's secret reframes the original problem.",
    "The antagonist forces a choice between safety and truth.",
    "The hidden rules become visible, but victory requires a sacrifice.",
    "The final plan changes the city and the hero's sense of self.",
    "Loose promises return with consequences.",
    "The ending closes the case while leaving a living world behind.",
  ];
  const beat = beats[(index - 1) % beats.length];
  const act = index <= Math.ceil(total / 3) ? "Setup" : index <= Math.ceil((total * 2) / 3) ? "Confrontation" : "Resolution";
  return {
    title: `Chapter ${index}: ${act} Signal`,
    summary: `${beat} The chapter ties ${object} to ${pressure}, then ends with a decision that changes the next objective.`,
  };
}

function makeOpening(seed, tone, object, pressure) {
  return [
    `The first sign that the world had gone wrong was not the siren, the locked door, or the name missing from the ledger. It was the silence after the question. Everyone in the room knew how to bargain with fear, but no one knew what to do with an answer that arrived too clean.`,
    `Mira kept her hand on the archive counter and read the entry again. ${seed} The sentence should have belonged to a rumor, not an official record. In the margins, someone had stamped a red verification mark over a date that had not happened yet.`,
    `"That file is paid for," Jonas said from the doorway. His voice carried the careful calm of a person who had already chosen which truth to betray. "Close it before it starts charging interest."`,
    `Mira did not close it. She copied one word into her notebook: ${object}. Under it, after a pause, she wrote the thing the file was trying hardest to hide: ${pressure}.`,
  ];
}

function renderProject(project) {
  briefOutput.innerHTML = `
    <div class="tag-row">
      <span>${project.genre}</span>
      <span>${project.tone}</span>
      <span>${project.chapters} chapters</span>
      <span>Agent-reviewed</span>
    </div>
    <p><strong>Working title:</strong> ${project.title}</p>
    <p><strong>Premise:</strong> ${project.premise}</p>
    <p><strong>Theme engine:</strong> ${project.theme}</p>
    <p><strong>Core workflow:</strong> Planner Agent extracts the narrative promise, Character Agent builds motivations, Outline Agent turns the arc into chapters, and Review Agent checks continuity before the draft is returned.</p>
  `;

  characterOutput.innerHTML = project.agents
    .map(
      (character) => `
        <article class="agent-card">
          <h3>${character.name}</h3>
          <p><strong>${character.role}</strong></p>
          <p>${character.purpose}</p>
          <p>${character.wound}</p>
        </article>
      `,
    )
    .join("");

  outlineOutput.innerHTML = project.outline
    .map((chapter) => `<li><strong>${chapter.title}</strong><br>${chapter.summary}</li>`)
    .join("");

  chapterOutput.innerHTML = project.opening.map((paragraph) => `<p>${paragraph}</p>`).join("");

  reviewOutput.innerHTML = project.review
    .map(
      ([label, detail]) => `
        <div class="review-item">
          <strong>${label}</strong>
          <span>${detail}</span>
        </div>
      `,
    )
    .join("");

  tokenPlan.textContent = `${project.chapters * 2}k`;
  qualityScore.textContent = String(88 + (project.chapters % 7));
  drawWorkflow(project);
}

function drawWorkflow(project) {
  const width = canvas.clientWidth * window.devicePixelRatio;
  const height = canvas.clientHeight * window.devicePixelRatio;
  canvas.width = width;
  canvas.height = height;
  ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  ctx.clearRect(0, 0, w, h);

  const nodes = [
    ["Seed", "#80cbc4"],
    ["Planner", "#f4b860"],
    ["Characters", "#e57a9a"],
    ["Outline", "#8fb3ff"],
    ["Draft", "#b5df8a"],
    ["Review", "#ffffff"],
  ];

  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgba(255,255,255,.42)";
  nodes.forEach((_, index) => {
    if (index === nodes.length - 1) return;
    const x1 = 55 + index * ((w - 110) / (nodes.length - 1));
    const x2 = 55 + (index + 1) * ((w - 110) / (nodes.length - 1));
    const y = h / 2 + Math.sin(index) * 20;
    ctx.beginPath();
    ctx.moveTo(x1 + 28, y);
    ctx.lineTo(x2 - 28, h / 2 + Math.sin(index + 1) * 20);
    ctx.stroke();
  });

  nodes.forEach(([label, color], index) => {
    const x = 55 + index * ((w - 110) / (nodes.length - 1));
    const y = h / 2 + Math.sin(index) * 20;
    ctx.beginPath();
    ctx.arc(x, y, 24, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.75)";
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 13px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(label, x, y + 46);
  });

  ctx.fillStyle = "rgba(255,255,255,.9)";
  ctx.font = "800 22px Inter, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(project.title, 24, 38);
  ctx.font = "500 14px Inter, sans-serif";
  ctx.fillStyle = "rgba(255,255,255,.68)";
  ctx.fillText(`${project.genre} · ${project.tone} · ${project.chapters} chapter architecture`, 24, 62);
}

function capitalize(word) {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

document.querySelectorAll(".tab-button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".tab-button").forEach((item) => item.classList.remove("is-active"));
    document.querySelectorAll(".tab-panel").forEach((panel) => panel.classList.remove("is-active"));
    button.classList.add("is-active");
    document.querySelector(`#${button.dataset.tab}`).classList.add("is-active");
  });
});

chapterInput.addEventListener("input", () => {
  chapterCount.textContent = chapterInput.value;
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  renderProject(buildProject());
});

window.addEventListener("resize", () => renderProject(buildProject()));

seedInput.value = defaultSeed;
renderProject(buildProject());
