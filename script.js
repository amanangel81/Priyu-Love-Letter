const intro = document.getElementById("intro")
const quiz = document.getElementById("quiz")
const letterPage = document.getElementById("letterPage")

const qIndex = document.getElementById("qIndex")
const questionText = document.getElementById("questionText")
const answerInput = document.getElementById("answerInput")
const submitBtn = document.getElementById("submitBtn")
const statusEl = document.getElementById("status")

const startBtn = document.getElementById("startBtn")
const replayBtn = document.getElementById("replayBtn")

const CANONICAL_Q3 = "from my feet to my head way past the sky"

const questions = [
  {
    prompt: "Where was our first date my guju ting?",
    validate: answer => {
      const n = normalize(answer)
      return (
        n === "motel no tell" ||
        n === "motel notell" ||
        n.replace(/\s/g, "") === "motelnotell"
      )
    },
    wrongMsg: "Try the place name you always tease me about ❤️"
  },
  {
    prompt: "What day did we start dating?",
    validate: answer => {
      const n = normalize(answer)
      const hasMonth = n.includes("october") || /\boct\b/.test(n)
      const hasDay = /\b29(th)?\b/.test(n)
      const numericDate = n === "10 29" || n === "10 29th" || n.includes("10 29")
      return (hasMonth && hasDay) || numericDate
    },
    wrongMsg: "Think of our date in late October 😉"
  },
  {
    prompt: "How much do I say I love you",
    validate: answer => isCloseEnoughQ3(answer),
    wrongMsg: "Any close version of your sweet line should work. You got this ❤️"
  }
]

let current = 0

startBtn.addEventListener("click", () => {
  intro.classList.add("hidden")
  quiz.classList.remove("hidden")
  current = 0
  renderQuestion()
  answerInput.focus()
})

replayBtn.addEventListener("click", () => {
  letterPage.classList.add("hidden")
  quiz.classList.remove("hidden")
  current = 0
  renderQuestion()
  answerInput.focus()
})

submitBtn.addEventListener("click", onSubmit)

answerInput.addEventListener("keydown", e => {
  if (e.key === "Enter") onSubmit()
})

function renderQuestion() {
  const item = questions[current]
  qIndex.textContent = String(current + 1)
  questionText.textContent = item.prompt
  answerInput.value = ""
  statusEl.textContent = ""
  statusEl.className = "status"
}

function onSubmit() {
  const item = questions[current]
  const raw = answerInput.value || ""

  if (!raw.trim()) {
    showStatus("Type your answer first ❤️", false)
    return
  }

  const passed = item.validate(raw)

  if (passed) {
    heartBurst()
    showStatus("Correct ❤️", true)

    setTimeout(() => {
      current += 1
      if (current < questions.length) {
        renderQuestion()
      } else {
        quiz.classList.add("hidden")
        letterPage.classList.remove("hidden")
        for (let i = 0; i < 3; i += 1) heartBurst(true)
      }
    }, 420)
  } else {
    showStatus(item.wrongMsg, false)
  }
}

function showStatus(message, ok) {
  statusEl.textContent = message
  statusEl.className = ok ? "status ok" : "status error"
}

function normalize(str) {
  return String(str)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

function tokenCoverage(input, target) {
  const a = new Set(normalize(input).split(" ").filter(Boolean))
  const b = new Set(normalize(target).split(" ").filter(Boolean))
  if (!a.size || !b.size) return 0

  let overlap = 0
  b.forEach(word => {
    if (a.has(word)) overlap += 1
  })
  return overlap / b.size
}

function levenshtein(a, b) {
  const s = normalize(a)
  const t = normalize(b)

  if (!s.length) return t.length
  if (!t.length) return s.length

  const rows = s.length + 1
  const cols = t.length + 1
  const dp = Array.from({ length: rows }, () => Array(cols).fill(0))

  for (let i = 0; i < rows; i += 1) dp[i][0] = i
  for (let j = 0; j < cols; j += 1) dp[0][j] = j

  for (let i = 1; i < rows; i += 1) {
    for (let j = 1; j < cols; j += 1) {
      const cost = s[i - 1] === t[j - 1] ? 0 : 1
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      )
    }
  }

  return dp[rows - 1][cols - 1]
}

function similarity(a, b) {
  const s = normalize(a)
  const t = normalize(b)
  const maxLen = Math.max(s.length, t.length)
  if (!maxLen) return 1
  const dist = levenshtein(s, t)
  return 1 - dist / maxLen
}

function isCloseEnoughQ3(answer) {
  const n = normalize(answer)
  if (!n) return false

  if (n === CANONICAL_Q3) return true

  const hasPhraseA = n.includes("from my feet to my head")
  const hasPhraseB = n.includes("way past the sky")
  if (hasPhraseA || hasPhraseB) return true

  const coreWords = ["feet", "head", "sky"]
  const coreHits = coreWords.filter(w => n.includes(w)).length
  if (coreHits >= 2) return true

  const coverage = tokenCoverage(n, CANONICAL_Q3)
  const sim = similarity(n, CANONICAL_Q3)

  return coverage >= 0.5 || sim >= 0.58
}

function makeFloating() {
  const wrap = document.getElementById("floatingWrap")
  const emojis = ["❤️", "🌹", "💗", "💖", "💕", "🥀"]
  const total = 36

  for (let i = 0; i < total; i += 1) {
    const el = document.createElement("span")
    el.className = "floaty"
    el.textContent = emojis[Math.floor(Math.random() * emojis.length)]

    const left = Math.random() * 100
    const delay = Math.random() * 10
    const duration = 12 + Math.random() * 12
    const size = 16 + Math.random() * 22
    const drift = `${Math.floor(Math.random() * 140 - 70)}px`

    el.style.left = `${left}vw`
    el.style.animationDelay = `${delay}s`
    el.style.animationDuration = `${duration}s`
    el.style.fontSize = `${size}px`
    el.style.setProperty("--drift", drift)

    wrap.appendChild(el)
  }
}

function heartBurst(centered = false) {
  const symbols = ["❤️", "🌹", "💖", "💕", "💘"]
  const count = 14
  const cx = centered ? window.innerWidth / 2 : window.innerWidth / 2
  const cy = centered ? window.innerHeight / 2 : window.innerHeight / 2

  for (let i = 0; i < count; i += 1) {
    const el = document.createElement("span")
    el.className = "burst"
    el.textContent = symbols[Math.floor(Math.random() * symbols.length)]
    el.style.left = `${cx}px`
    el.style.top = `${cy}px`

    const angle = (Math.PI * 2 * i) / count
    const radius = 80 + Math.random() * 110
    const x = Math.cos(angle) * radius
    const y = Math.sin(angle) * radius

    el.style.setProperty("--x", `${x}px`)
    el.style.setProperty("--y", `${y}px`)

    document.body.appendChild(el)
    setTimeout(() => el.remove(), 980)
  }
}

makeFloating()
