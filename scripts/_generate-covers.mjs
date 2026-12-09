import fs from "node:fs";
import path from "node:path";

const HORDE = "https://stablehorde.net/api/v2";
const APIKEY = "0000000000";
const CLIENT = "eng4thai:cover-art:1.0";
const MODEL = "Deliberate";
// tiers: try larger first, fall back if Horde asks for upfront kudos
const SIZE_TIERS = [
  { width: 896, height: 512, steps: 20 },
  { width: 768, height: 448, steps: 20 },
  { width: 640, height: 384, steps: 16 },
];
const CONCURRENCY = 5;
const MAX_ATTEMPTS = 4;
const JOB_TIMEOUT_MS = 12 * 60 * 1000;

const STYLE =
  "warm painterly editorial illustration, oil painting style, soft golden window light, cream and antique gold tones, deep navy blue and burnt orange accents, cozy inviting atmosphere, clean composition, empty book covers without lettering, no text, no letters, no logo, no watermark";

// post number -> scene subject (must match the article content)
const SUBJECTS = {
  101: "a tidy study desk with an open self-study planner, a stack of English books, sharpened pencils, a calendar and a small path drawn across the planner page",
  102: "a bright classroom table prepared for a speaking warm-up game with colorful conversation cards, dice, a small bell and chairs arranged in a circle",
  103: "a vintage radio and headphones on a wooden desk beside an open notebook and a cup of coffee, gentle sound waves drifting from the speaker",
  104: "a pinboard covered with colorful grammar infographics, sentence diagrams, arrows and sticky notes in a cozy staff room",
  105: "a cozy reading nook with a stack of leveled storybooks, a soft blanket, a warm lamp and an open picture book waiting on a chair",
  106: "an open dictionary with highlighted word lists, fanned flashcards, a magnifying glass and a pencil on a study desk",
  107: "a teacher's desk with a folded newspaper, neat printed worksheets, scissors, a red pen and a steaming coffee cup",
  108: "a classroom listening corner with a laptop, large headphones, a small timer and printed transcripts stacked on the table",
  109: "a living room coffee table with a TV remote set aside, headphones, a notebook and a cup of tea in warm evening light",
  110: "an open vocabulary notebook with three neat columns ruled on the page, colorful pens and sticky index tabs beside it",
  111: "a wall clock beside a hand-drawn grammar timeline on a notepad, three colorful markers and a cup of coffee on a desk",
  112: "a collaborative classroom table with newspaper pages cut into jigsaw puzzle pieces, four chairs and colored folders",
  113: "a small wooden ladder leaning against a bookshelf filled with books of different sizes, a child's hand reaching for one",
  114: "a study desk with a laptop showing a level test, a printed study roadmap, a calendar and highlighters",
  115: "a professional office desk with an email draft on a laptop, a coffee cup, a notebook with arrow doodles and a fountain pen",
  116: "a podcast recording corner with a condenser microphone, headphones, a laptop and a paper script on a stand",
  117: "a laptop playing a video on a tidy desk, headphones, a notebook listing favorite channels and a cup of tea",
  118: "a graduate study desk with a thick thesis manuscript, academic papers, a highlighter and reading glasses",
  119: "a whiteboard with branching decision paths and forked arrows drawn in navy and orange marker, a marker tray below",
  120: "two coffee cups on a cafe table with friendly speech bubbles doodled on napkins and a small phrase notebook",
  121: "an IELTS reading answer sheet, an open reading passage, a pencil, an eraser and a small timer on a desk",
  122: "a teacher's desk with a stack of assessment rubrics, checklists, a red pen and an open grade book",
  123: "a newspaper spread across a breakfast table with a highlighter, reading glasses and a cup of coffee",
  124: "a cozy armchair with headphones resting on the arm, a tablet showing a podcast playlist and a folded blanket",
  125: "a writer's desk with an open essay draft, a laptop, sticky notes showing an outline and a fountain pen",
  126: "a small mirror on a desk beside a voice recorder, speaking prompt cards and a cup of tea in encouraging morning light",
  127: "a large open reference book surrounded by neatly labeled folders, colored tabs and bookmarks on a wide desk",
  128: "a meeting table with a laptop, a printed agenda, coffee cups, a presentation clicker and a notepad",
  129: "a laptop with a friendly glowing assistant orb on the screen, headphones, a notebook and coffee on a clean desk",
  130: "a vintage record player with a phonetic chart poster on the wall and a small microphone on a wooden desk",
  131: "an elegant library desk with an old grammar book, a magnifying glass and notes filled with sentence diagrams",
  132: "a world map spread on a table with small flags, two coffee cups and a handshake sketched on a notepad",
  133: "a desk arranged with six profession items: a stethoscope, a gavel, a laptop, a hard hat, a calculator and a hotel key",
  134: "a study desk with practice test booklets, answer sheets, a stopwatch and a row of sharpened pencils",
  135: "a long winding path drawn across a desk map leading from a small beginner book to a globe, milestone flags along the way",
  136: "a habit tracker calendar, a weekly planner, a small plant and a cup of coffee on a tidy self-study desk",
  137: "a home online-teaching setup with a laptop on a stand, a ring light, headphones and a small whiteboard",
  138: "a teacher's craft table with blank worksheets, scissors, glue, colored paper and a printer in warm light",
  139: "a young green plant sprouting in a small pot beside a stack of books on a sunlit windowsill, growth metaphor",
  140: "a bookshelf with teaching books, a framed certificate, a notebook and a cup of tea on a small table",
  141: "a tablet, laptop and smartphone arranged on a desk with headphones, a stylus and an app notebook",
  142: "a clipboard with a rubric grid, colored pens and a folder of student work on a teacher's desk",
  143: "an open library card catalog drawer with labeled index cards, a warm lamp and a cup of coffee",
  144: "a sunny playroom table with alphabet blocks, picture books, crayons and a paper hand puppet",
  145: "a polished interview desk with a resume, a suit jacket over the chair, a notebook with STAR notes and a glass of water",
  146: "an open suitcase with a passport, boarding pass, phrasebook and camera on a bed in warm morning light",
  147: "a developer's desk with a laptop showing code, a notebook of standup notes, headphones and a coffee mug",
  148: "a customer service help desk with a headset, a computer, a notebook of polite phrases and a cup of tea",
  149: "a small stage with a wooden podium and a microphone under a warm spotlight, rows of empty chairs",
  150: "a scholar's desk with a thesis manuscript, citation cards, a fountain pen and a library shelf in the background",
  151: "a reception desk with a clipboard, a stethoscope, a hotel service bell and a warm lamp side by side",
  152: "a negotiation table with two coffee cups, a contract folder, a pen and a handshake sketched on a notepad",
  153: "a networking event table with name badges, coffee cups, a plate of snacks and a stack of business cards",
  154: "a tidy desk with an open professional email draft on a laptop, a coffee cup, a notebook and a desk lamp",
};

const statePath = path.join(process.cwd(), "scripts", "_cover-state.json");
const tmpDir = path.join(process.env.TEMP || process.env.TMP || ".", "eng4thai-covers");
fs.mkdirSync(tmpDir, { recursive: true });

const data = JSON.parse(fs.readFileSync("scripts/_covers-data.json", "utf8"));
const posts = data.posts.filter((p) => p.post_number >= 101 && p.post_number <= 154);

let state = { jobs: {} };
if (fs.existsSync(statePath)) {
  state = JSON.parse(fs.readFileSync(statePath, "utf8"));
}

const saveState = () =>
  fs.writeFileSync(statePath, JSON.stringify(state, null, 2), "utf8");

const log = (...args) => {
  const line = `[${new Date().toISOString()}] ${args.join(" ")}`;
  console.log(line);
  fs.appendFileSync(path.join(process.cwd(), "scripts", "_cover-run.log"), line + "\n");
};

const headers = { apikey: APIKEY, "Client-Agent": CLIENT, "Content-Type": "application/json" };

async function submit(post) {
  const prompt = `${SUBJECTS[post.post_number]}, ${STYLE}`;
  const attempts = (state.jobs[post.post_number]?.attempts ?? 0) + 1;
  const tier = SIZE_TIERS[Math.min(attempts - 1, SIZE_TIERS.length - 1)];
  const body = {
    prompt,
    params: {
      width: tier.width,
      height: tier.height,
      steps: tier.steps,
      cfg_scale: 6,
      n: 1,
      karras: true,
    },
    nsfw: false,
    censor_nsfw: false,
    r2: true,
    models: [MODEL],
  };
  const res = await fetch(`${HORDE}/generate/async`, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`submit ${res.status}: ${text.slice(0, 200)}`);
  const json = JSON.parse(text);
  const job = {
    postNumber: post.post_number,
    slug: post.slug,
    id: json.id,
    status: "queued",
    attempts,
    width: tier.width,
    height: tier.height,
    steps: tier.steps,
    submittedAt: Date.now(),
    file: null,
  };
  state.jobs[post.post_number] = job;
  saveState();
  log(`submit #${post.post_number} id=${job.id} attempt=${attempts} ${tier.width}x${tier.height}/${tier.steps}st`);
}

async function check(job) {
  const res = await fetch(`${HORDE}/generate/check/${job.id}`, { headers });
  if (!res.ok) return "pending";
  const json = await res.json();
  if (json.faulted) return "failed";
  if (!json.done) return "pending";
  return "done";
}

async function download(job) {
  const res = await fetch(`${HORDE}/generate/status/${job.id}`, { headers });
  if (!res.ok) throw new Error(`status ${res.status}`);
  const json = await res.json();
  const gen = json.generations?.[0];
  if (!gen?.img) throw new Error("no generation url");
  if (gen.censored) throw new Error("censored");
  if (!json.generations?.[0]?.img) throw new Error("no image");
  const imgRes = await fetch(gen.img);
  if (!imgRes.ok) throw new Error(`download ${imgRes.status}`);
  const buf = Buffer.from(await imgRes.arrayBuffer());
  if (buf.length < 20000 || buf.toString("ascii", 0, 4) !== "RIFF") {
    throw new Error(`bad image (${buf.length} bytes)`);
  }
  const dest = path.join(tmpDir, `${job.slug}.webp`);
  fs.writeFileSync(dest, buf);
  job.file = dest;
  job.model = gen.model;
  job.worker = gen.worker_name;
  log(`done #${job.postNumber} ${gen.model}/${gen.worker_name} ${buf.length} bytes`);
}

async function main() {
  const pending = posts.filter((p) => {
    const j = state.jobs[p.post_number];
    return !j || j.status !== "done";
  });
  log(`posts=${posts.length} pending=${pending.length} concurrency=${CONCURRENCY}`);

  while (true) {
    const remaining = posts.filter((p) => state.jobs[p.post_number]?.status !== "done");
    if (remaining.length === 0) break;

    // Submit
    const active = Object.values(state.jobs).filter(
      (j) => j.status === "queued" || j.status === "running"
    ).length;
    const toSubmit = remaining
      .filter((p) => {
        const j = state.jobs[p.post_number];
        return !j || (j.status === "failed" && j.attempts < MAX_ATTEMPTS);
      })
      .slice(0, Math.max(0, CONCURRENCY - active));
    for (const p of toSubmit) {
      try {
        await submit(p);
      } catch (err) {
        log(`submit error #${p.post_number}: ${err.message}`);
        if (String(err.message).includes("KudosUpfront")) {
          const prev = state.jobs[p.post_number];
          const nextAttempt = (prev?.attempts ?? 0) + 1;
          state.jobs[p.post_number] = {
            postNumber: p.post_number,
            slug: p.slug,
            id: null,
            status: "failed",
            attempts: nextAttempt,
            error: "kudos",
          };
          saveState();
        }
        break;
      }
    }

    // Poll
    const open = Object.values(state.jobs).filter(
      (j) => j.status === "queued" || j.status === "running"
    );
    for (const job of open) {
      if (Date.now() - job.submittedAt > JOB_TIMEOUT_MS) {
        job.status = "failed";
        job.error = "timeout";
        log(`timeout #${job.postNumber} id=${job.id}`);
        saveState();
        continue;
      }
      try {
        const status = await check(job);
        if (status === "done") {
          try {
            await download(job);
            job.status = "done";
          } catch (err) {
            job.status = "failed";
            job.error = err.message;
            log(`download failed #${job.postNumber}: ${err.message}`);
          }
          saveState();
        } else if (status === "failed") {
          job.status = "failed";
          saveState();
          log(`failed #${job.postNumber} id=${job.id}`);
        }
      } catch (err) {
        log(`poll error #${job.postNumber}: ${err.message}`);
      }
    }

    const doneCount = Object.values(state.jobs).filter((j) => j.status === "done").length;
    log(`progress ${doneCount}/${posts.length} open=${open.length}`);
    await new Promise((r) => setTimeout(r, 15000));
  }

  const failed = posts.filter((p) => state.jobs[p.post_number]?.status === "done" ? false : true);
  log(`finished done=${posts.length - failed.length} failed=${failed.length}`);
  if (failed.length) log(`failed posts: ${failed.map((p) => p.post_number).join(",")}`);
}

await main();
