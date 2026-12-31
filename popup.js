const checkButton = document.getElementById("check-button");
const statusMessage = document.getElementById("status");
const downloadReportButton = document.getElementById("download-report");
const reportStatus = document.getElementById("report-status");
const resultsContainer = document.getElementById("results");
const automatedScore = document.getElementById("automated-score");
const manualReviewCount = document.getElementById("manual-review-count");
const checklistControls = document.getElementById("checklist-controls");
const checklistForm = document.getElementById("checklist-form");
const checklistStatus = document.getElementById("checklist-status");
const manualChecklistSummary = document.getElementById("manual-checklist-summary");
const checklistSubmissionSummary = document.getElementById("checklist-submission-summary");
const submitChecklistButton = document.getElementById("submit-checklist");
const resetChecklistButton = document.getElementById("reset-checklist");
const checkedRules = ["image-alt", "button-name", "link-name", "label", "select-name", "color-contrast"];
const checklistStoragePrefix = "keyboard-checklist:";
const manualScoreFormula = "হাতে পরীক্ষার স্কোর = ১০০ × পাস ÷ (পাস + ফেল)। প্রযোজ্য নয় এবং উত্তর না দেওয়া প্রশ্ন স্কোরে ধরা হয় না।";
const checklistQuestionNames = ["tab-reach", "focus-visible", "tab-order", "button-keys", "escape-close", "focus-trap"];
let checklistStorageKey = null;
let checklistAnswers = {};
let latestScan = null;
const ruleGuidance = {
  "image-alt": {
    title: "ছবির বিকল্প বর্ণনা নেই",
    problem: "ছবিতে কী আছে, তা লেখায় বলা হয়নি।",
    affects: "স্ক্রিন রিডার ব্যবহারকারী অন্ধ বা কম দৃষ্টিশক্তিসম্পন্ন মানুষ ছবির তথ্য জানতে পারেন না।",
    fix: 'ছবির অর্থ বোঝায় এমন alt লেখা দিন। সাজসজ্জার ছবি হলে alt="" ব্যবহার করুন।',
    example: '<img src="photo.jpg" alt="সবুজ মাঠে শিশুদের খেলা">'
  },
  "button-name": {
    title: "বাটনের নাম নেই",
    problem: "বাটনটি কী কাজ করে, তার কোনো পাঠযোগ্য নাম নেই।",
    affects: "স্ক্রিন রিডার ব্যবহারকারী এবং কণ্ঠ দিয়ে ওয়েবসাইট চালান এমন মানুষ বাটনের কাজ বুঝতে পারেন না।",
    fix: "বাটনের ভেতরে কাজের নাম লিখুন। শুধু আইকন থাকলে aria-label দিন।",
    example: '<button type="button">খুঁজুন</button>'
  },
  "link-name": {
    title: "লিংকের নাম নেই",
    problem: "লিংকটি কোথায় নিয়ে যায়, তা বোঝার মতো কোনো নাম নেই।",
    affects: "স্ক্রিন রিডার ব্যবহারকারী এবং কীবোর্ড দিয়ে লিংক খোঁজেন এমন মানুষ লিংকের গন্তব্য বুঝতে পারেন না।",
    fix: "লিংকের ভেতরে গন্তব্য বোঝায় এমন লেখা দিন।",
    example: '<a href="/contact">যোগাযোগ করুন</a>'
  },
  "label": {
    title: "ইনপুটের জন্য লেবেল নেই",
    problem: "ইনপুটে কী তথ্য দিতে হবে, তা বোঝানোর কোনো label নেই।",
    affects: "স্ক্রিন রিডার ব্যবহারকারী এবং কণ্ঠ দিয়ে ওয়েবসাইট চালান এমন মানুষ কোন ফিল্ডে কী লিখতে হবে তা বুঝতে পারেন না।",
    fix: "ইনপুটের জন্য একটি label দিন। label-এর for আর ইনপুটের id-তে একই মান লিখুন।",
    example: '<label for="email">ইমেইল ঠিকানা</label>\n<input id="email" type="email">'
  },
  "select-name": {
    title: "সিলেক্ট ফিল্ডের নাম নেই",
    problem: "ড্রপডাউন থেকে কী বেছে নিতে হবে, তা বোঝার মতো কোনো নাম নেই।",
    affects: "স্ক্রিন রিডার ব্যবহারকারী এবং কীবোর্ড দিয়ে ফর্ম চালান এমন মানুষ ফিল্ডটির উদ্দেশ্য বুঝতে পারেন না।",
    fix: "select-এর id ব্যবহার করে একটি label দিন অথবা সঠিক aria-label/aria-labelledby ব্যবহার করুন।",
    example: '<label for="district">জেলা</label>\n<select id="district">...</select>'
  },
  "placeholder-name": {
    title: "ফর্ম ফিল্ডটি কেবল placeholder-এর উপর নির্ভরশীল",
    problem: "এই ইনপুট বা textarea-এর স্থায়ী label নেই; এটি শুধু placeholder-এর লেখার ওপর নির্ভর করছে।",
    affects: "টাইপ করা শুরু করলে placeholder মুছে যেতে পারে। স্ক্রিন রিডার ব্যবহারকারীরাও ফিল্ডটির উদ্দেশ্য বুঝতে নাও পারেন।",
    fix: "শুধু placeholder-এর বদলে দৃশ্যমান label দিন। placeholder-কে অতিরিক্ত সহায়ক লেখা হিসেবে রাখুন।",
    example: '<label for="name">নাম</label>\n<input id="name" type="text" placeholder="যেমন: রফিক">'
  },
  "color-contrast": {
    title: "লেখার রঙের কনট্রাস্ট পর্যাপ্ত নয়",
    problem: "লেখা ও পটভূমির কনট্রাস্ট প্রয়োজনীয় অনুপাতে নেই।",
    affects: "কম দৃষ্টিশক্তি, বর্ণান্ধতা বা কনট্রাস্ট সংবেদনশীল মানুষ লেখাটি পড়তে নাও পারেন।",
    fix: "লেখা বা পটভূমির রং এমনভাবে বদলান, যাতে কনট্রাস্ট প্রয়োজনীয় অনুপাতের সমান বা বেশি হয়।",
    example: "পটভূমি সাদা ও লেখা #555555 হলে স্বাভাবিক লেখার কনট্রাস্ট সাধারণত ৪.৫:১-এর বেশি।"
  }
};
const impactLabels = {
  minor: "কম",
  moderate: "মাঝারি",
  serious: "গুরুতর",
  critical: "অতি গুরুতর",
  unspecified: "নির্ধারিত হয়নি"
};
const impactWeights = {
  critical: 4,
  serious: 3,
  moderate: 2,
  minor: 1,
  unspecified: 1
};
const manualReviewGuidance = {
  bgGradient: {
    title: "গ্রেডিয়েন্ট পটভূমি",
    instruction: "গ্রেডিয়েন্টের সবচেয়ে কম কনট্রাস্ট থাকা অংশে লেখার রং মেপে প্রয়োজনীয় অনুপাত মিলিয়ে দেখুন।"
  },
  bgImage: {
    title: "পটভূমির ছবি",
    instruction: "ছবির ওপর লেখার প্রতিটি অংশে লেখার ও পটভূমির রং মেপে প্রয়োজনীয় কনট্রাস্ট মিলিয়ে দেখুন।"
  },
  imgNode: {
    title: "উপাদানের ভেতরে ছবি",
    instruction: "ছবির ওপর বা পাশে থাকা লেখার দৃশ্যমান রং ও পটভূমির কনট্রাস্ট মেপে দেখুন।"
  },
  bgOverlap: {
    title: "অন্য উপাদানের আড়ালে থাকা লেখা",
    instruction: "লেখার ওপর থাকা উপাদানসহ দৃশ্যমান অবস্থায় কনট্রাস্ট মাপুন। লেখাটি ঢাকা পড়লে বিন্যাসও ঠিক করুন।"
  },
  complexTextShadows: {
    title: "লেখার জটিল ছায়া",
    instruction: "ছায়াসহ লেখাটি দেখে লেখার রং ও পটভূমির কনট্রাস্ট মেপে দেখুন।"
  },
  fgAlpha: {
    title: "লেখার স্বচ্ছ রং",
    instruction: "পটভূমির সঙ্গে মিশে যাওয়ার পর লেখার যে রং দেখা যায়, সেটির কনট্রাস্ট মেপে দেখুন।"
  },
  elmPartiallyObscured: {
    title: "অন্য উপাদানে আংশিক ঢাকা",
    instruction: "ঢাকা পড়া অংশসহ লেখাটি দেখে দৃশ্যমান রং ও পটভূমির কনট্রাস্ট মেপে দেখুন।"
  },
  elmPartiallyObscuring: {
    title: "অন্য উপাদানের ওপর পড়া লেখা",
    instruction: "উপাদানটি অন্য কিছুর ওপর পড়েছে কি না দেখুন; ঢেকে গেলে বিন্যাস ঠিক করে কনট্রাস্ট মাপুন।"
  },
  outsideViewport: {
    title: "পর্দার বাইরে থাকা উপাদান",
    instruction: "পাতায় স্ক্রল করে উপাদানটি দৃশ্যমান করুন, তারপর লেখার ও পটভূমির কনট্রাস্ট মেপে দেখুন।"
  },
  equalRatio: {
    title: "লেখা ও পটভূমির রং মিলে গেছে",
    instruction: "লেখা ও পটভূমির রং আলাদা করে এমন রং বেছে নিন, তারপর কনট্রাস্ট মেপে দেখুন।"
  },
  shortTextContent: {
    title: "লেখা খুব সংক্ষিপ্ত",
    instruction: "লেখাটি সত্যিই পাঠ্য কি না দেখুন; পাঠ্য হলে তার রং ও পটভূমির কনট্রাস্ট মেপে দেখুন।"
  },
  nonBmp: {
    title: "শুধু বিশেষ চিহ্ন বা ইমোজি",
    instruction: "চিহ্নটি অর্থবহ কি না দেখুন; লেখা থাকলে সেটির রং ও পটভূমির কনট্রাস্ট মেপে দেখুন।"
  },
  pseudoContent: {
    title: "CSS দিয়ে যোগ করা লেখা",
    instruction: "CSS-এর ::before বা ::after দিয়ে যোগ করা অংশসহ লেখাটি দেখে কনট্রাস্ট মেপে দেখুন।"
  },
  default: {
    title: "সাধারণ কারণ",
    instruction: "পাতায় উপাদানটি দেখে লেখার ও পটভূমির রং কনট্রাস্ট মাপার টুলে পরীক্ষা করুন।"
  },
  unknown: {
    title: "কারণ নির্ধারণ করা যায়নি",
    instruction: "পাতায় উপাদানটি দেখে লেখার ও পটভূমির রং কনট্রাস্ট মাপার টুলে পরীক্ষা করুন।"
  }
};

function toBanglaDigits(value) {
  return String(value).replace(/\d/g, (digit) => "০১২৩৪৫৬৭৮৯"[Number(digit)]);
}

function formatContrastRatio(value) {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const ratio = String(value)
    .trim()
    .replace(/(?:\s*:\s*[1১])+\s*$/, "")
    .trim();
  return `${toBanglaDigits(ratio)}:১`;
}

function groupIncompleteByReason(items) {
  const groups = new Map();
  for (const node of items) {
    const reasonKeys = Array.isArray(node.reasonKeys) ? node.reasonKeys : [];
    const reasonKey = reasonKeys.find((key) =>
      Object.prototype.hasOwnProperty.call(manualReviewGuidance, key)
    ) || reasonKeys[0] || "";
    const guidance = Object.prototype.hasOwnProperty.call(manualReviewGuidance, reasonKey)
      ? manualReviewGuidance[reasonKey]
      : {
        title: reasonKey ? `অজানা কারণ: ${reasonKey}` : manualReviewGuidance.unknown.title,
        instruction: manualReviewGuidance.unknown.instruction
      };

    if (!groups.has(reasonKey)) {
      groups.set(reasonKey, {
        ...guidance,
        nodes: []
      });
    }
    groups.get(reasonKey).nodes.push(node);
  }
  return Array.from(groups.values());
}

checkButton.addEventListener("click", checkCurrentPage);
downloadReportButton.addEventListener("click", downloadReport);
checklistForm.addEventListener("change", saveChecklistAnswer);
submitChecklistButton.addEventListener("click", submitChecklist);
resetChecklistButton.addEventListener("click", resetChecklist);
updateChecklistSummary();
initializeChecklist();

async function initializeChecklist() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || typeof tab.url !== "string" || tab.url.length === 0) {
      checklistStatus.textContent = "এই পাতার ঠিকানা পাওয়া যায়নি; উত্তর সংরক্ষণ করা যাবে না।";
      return;
    }

    checklistStorageKey = checklistStoragePrefix + tab.url;
    const savedAnswers = localStorage.getItem(checklistStorageKey);
    if (savedAnswers) {
      const parsedAnswers = JSON.parse(savedAnswers);
      if (!parsedAnswers || typeof parsedAnswers !== "object" || Array.isArray(parsedAnswers)) {
        throw new Error("সংরক্ষিত উত্তর পড়া যায়নি।");
      }
      checklistAnswers = parsedAnswers;
      for (const [name, value] of Object.entries(checklistAnswers)) {
        if (checklistQuestionNames.includes(name) && ["pass", "fail", "na"].includes(value)) {
          const radio = Array.from(checklistForm.querySelectorAll('input[type="radio"]'))
            .find((option) => option.name === name && option.value === value);
          if (radio) {
            radio.checked = true;
          }
        }
      }
    }

    checklistControls.disabled = false;
    checklistStatus.textContent = "উত্তর এই পাতার জন্য সংরক্ষিত হবে।";
    updateChecklistSummary();
  } catch (error) {
    console.error("কীবোর্ড পরীক্ষার উত্তর লোড করা যায়নি।", error);
    checklistStatus.textContent = "উত্তর লোড করা যায়নি। পপআপ বন্ধ করে আবার খুলুন।";
  }
}

function saveChecklistAnswer(event) {
  const answer = event.target;
  if (!(answer instanceof HTMLInputElement) || answer.type !== "radio" || !checklistStorageKey) {
    return;
  }

  clearChecklistSubmissionSummary();
  checklistAnswers[answer.name] = answer.value;
  updateChecklistSummary();
  try {
    localStorage.setItem(checklistStorageKey, JSON.stringify(checklistAnswers));
    checklistStatus.textContent = "উত্তর এই পাতার জন্য সংরক্ষণ করা হয়েছে।";
  } catch (error) {
    console.error("কীবোর্ড পরীক্ষার উত্তর সংরক্ষণ করা যায়নি।", error);
    checklistStatus.textContent = "উত্তর সংরক্ষণ করা যায়নি। ব্রাউজারের স্টোরেজ পরীক্ষা করুন।";
  }
}

function submitChecklist() {
  const counts = getChecklistCounts();
  checklistSubmissionSummary.replaceChildren();

  const summary = document.createElement("p");
  summary.textContent =
    `পাস: ${toBanglaDigits(counts.pass)}টি, ফেল: ${toBanglaDigits(counts.fail)}টি, ` +
    `প্রযোজ্য নয়: ${toBanglaDigits(counts.notApplicable)}টি; ` +
    `এখনও উত্তর বাকি: ${toBanglaDigits(counts.unanswered)}টি।`;
  checklistSubmissionSummary.appendChild(summary);

  const manualScore = document.createElement("p");
  manualScore.textContent = formatManualChecklistScore(counts);
  checklistSubmissionSummary.appendChild(manualScore);

  const formula = document.createElement("p");
  formula.textContent = manualScoreFormula;
  checklistSubmissionSummary.appendChild(formula);

  const failedQuestions = checklistQuestionNames.filter((name) => checklistAnswers[name] === "fail");
  if (failedQuestions.length > 0) {
    const heading = document.createElement("h4");
    heading.textContent = "ফেল করা প্রশ্ন";
    const list = document.createElement("ul");
    for (const name of failedQuestions) {
      const radio = checklistForm.querySelector(`input[type="radio"][name="${name}"]`);
      const question = radio.closest("fieldset").querySelector("legend");
      const item = document.createElement("li");
      item.textContent = question.textContent;
      list.appendChild(item);
    }
    checklistSubmissionSummary.append(heading, list);
  } else {
    const noFailures = document.createElement("p");
    noFailures.textContent = "ফেল করা প্রশ্ন নেই।";
    checklistSubmissionSummary.appendChild(noFailures);
  }

  checklistSubmissionSummary.hidden = false;
}

function clearChecklistSubmissionSummary() {
  checklistSubmissionSummary.hidden = true;
  checklistSubmissionSummary.replaceChildren();
}

function resetChecklist() {
  if (!checklistStorageKey) {
    return;
  }

  try {
    localStorage.removeItem(checklistStorageKey);
    checklistAnswers = {};
    checklistForm.reset();
    clearChecklistSubmissionSummary();
    updateChecklistSummary();
    checklistStatus.textContent = "এই পাতার সব উত্তর মুছে ফেলা হয়েছে।";
  } catch (error) {
    console.error("কীবোর্ড পরীক্ষার উত্তর মুছে ফেলা যায়নি।", error);
    checklistStatus.textContent = "উত্তর মুছে ফেলা যায়নি। ব্রাউজারের স্টোরেজ পরীক্ষা করুন।";
  }
}

async function checkCurrentPage() {
  checkButton.disabled = true;
  downloadReportButton.disabled = true;
  latestScan = null;
  reportStatus.textContent = "";
  statusMessage.textContent = "বর্তমান পাতা পরীক্ষা করা হচ্ছে...";
  resultsContainer.replaceChildren();
  automatedScore.textContent = "স্কোর গণনা করা হচ্ছে...";
  manualReviewCount.textContent = "হাতে পর্যালোচনার সংখ্যা গণনা করা হচ্ছে...";

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || typeof tab.id !== "number") {
      throw new Error("সক্রিয় ব্রাউজার ট্যাব পাওয়া যায়নি।");
    }

    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ["axe.min.js"]
    });

    const [execution] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: async (ruleIds) => {
        const report = await axe.run(document, {
          runOnly: { type: "rule", values: ruleIds }
        });

        const violations = report.violations.map((violation) => ({
          id: violation.id,
          impact: violation.impact || "unspecified",
          nodes: violation.nodes.map((node) => ({
            target: node.target,
            html: node.html,
            contrast: node.any
              .map((check) => check.data)
              .find((data) => data && (
                data.fgColor ||
                data.bgColor ||
                data.contrastRatio ||
                data.expectedContrastRatio
              )) || null
          }))
        }));

        const incomplete = report.incomplete
          .filter((result) => result.id === "color-contrast")
          .flatMap((result) => result.nodes.map((node) => ({
            target: node.target,
            html: node.html,
            reasonKeys: Array.from(new Set([
              ...(node.any || []).map((check) => check.data && check.data.messageKey),
              ...(node.all || []).map((check) => check.data && check.data.messageKey),
              ...(node.none || []).map((check) => check.data && check.data.messageKey)
            ].filter((key) => typeof key === "string" && key.length > 0)))
          })));

        const passes = report.passes.map((pass) => ({
          id: pass.id,
          impact: pass.impact || "unspecified",
          count: pass.nodes.length
        }));

        const placeholderNodes = Array.from(document.querySelectorAll("input[placeholder], textarea[placeholder]"))
          .filter((field) => {
            if (field.matches("input") && ["hidden", "button", "submit", "reset", "image"].includes(field.type)) {
              return false;
            }

            const hasExplicitLabel = field.id
              ? Array.from(document.querySelectorAll("label")).some((label) => label.htmlFor === field.id)
              : false;
            const hasWrappingLabel = Boolean(field.closest("label"));
            const hasAriaLabel = field.hasAttribute("aria-label") && field.getAttribute("aria-label").trim();
            const hasAriaLabelledby = field.hasAttribute("aria-labelledby") && field.getAttribute("aria-labelledby").trim();
            const hasTitle = field.hasAttribute("title") && field.getAttribute("title").trim();

            return !hasExplicitLabel && !hasWrappingLabel && !hasAriaLabel && !hasAriaLabelledby && !hasTitle;
          })
          .map((field) => ({
            target: [field.tagName.toLowerCase() + (field.id ? "#" + field.id : "")],
            html: field.outerHTML
          }));

        if (placeholderNodes.length > 0) {
          violations.push({
            id: "placeholder-name",
            impact: "moderate",
            nodes: placeholderNodes
          });
        }

        return {
          pageTitle: document.title,
          pageUrl: location.href,
          violations,
          passes,
          incomplete
        };
      },
      args: [checkedRules]
    });

    if (!execution || !execution.result ||
      !Array.isArray(execution.result.violations) ||
      !Array.isArray(execution.result.passes) ||
      !Array.isArray(execution.result.incomplete) ||
      typeof execution.result.pageTitle !== "string" ||
      typeof execution.result.pageUrl !== "string") {
      throw new Error("পাতা থেকে পরীক্ষার ফলাফল পাওয়া যায়নি।");
    }

    displayResults(execution.result);
    latestScan = {
      ...execution.result,
      scannedAt: new Date().toISOString()
    };
    downloadReportButton.disabled = false;
  } catch (error) {
    console.error("পাতা পরীক্ষা করা যায়নি।", error);
    statusMessage.textContent = "পাতা পরীক্ষা করা যায়নি। এই পাতায় এক্সটেনশন চালানোর অনুমতি আছে কি না দেখুন।";
    automatedScore.textContent = "স্কোর গণনা করা যায়নি।";
    manualReviewCount.textContent = "হাতে পর্যালোচনার সংখ্যা পাওয়া যায়নি।";
  } finally {
    checkButton.disabled = false;
  }
}

function displayResults(result) {
  const violations = result.violations || [];
  const passes = result.passes || [];
  const incomplete = result.incomplete || [];
  const scoreDetails = calculateAutomatedScore(result);
  const checkedWeight = scoreDetails.checkedWeight;

  if (checkedWeight === 0) {
    automatedScore.textContent = "স্কোর নেই—কোনো উপাদান পরীক্ষা করা হয়নি।";
  } else {
    automatedScore.textContent = `স্কোর: ${toBanglaDigits(scoreDetails.score.toFixed(1))}/১০০`;
  }

  manualReviewCount.textContent =
    `হাতে পর্যালোচনা প্রয়োজন: ${toBanglaDigits(incomplete.length)}টি। এই ফল স্কোরে ধরা হয়নি।`;

  if (checkedWeight === 0 && incomplete.length === 0) {
    statusMessage.textContent = "কোনো উপাদান পরীক্ষা করা হয়নি।";
    return;
  }

  if (violations.length === 0 && incomplete.length === 0) {
    statusMessage.textContent = "এই পরীক্ষাগুলোতে কোনো সমস্যা পাওয়া যায়নি।";
    return;
  }

  const issueCount = violations.reduce((total, violation) => total + violation.nodes.length, 0);
  const manualCount = incomplete.length;
  if (manualCount > 0) {
    statusMessage.textContent = `${toBanglaDigits(issueCount)}টি সমস্যা এবং ${toBanglaDigits(manualCount)}টি হাতে পরীক্ষা করার বিষয় পাওয়া গেছে।`;
  } else {
    statusMessage.textContent = `${toBanglaDigits(issueCount)}টি সমস্যা পাওয়া গেছে।`;
  }

  for (const violation of violations) {
    const guidance = ruleGuidance[violation.id];
    if (!guidance) {
      continue;
    }

    const card = document.createElement("article");
    card.className = "violation";

    const heading = document.createElement("h2");
    heading.textContent = `${guidance.title} (${toBanglaDigits(violation.nodes.length)}টি)`;
    card.appendChild(heading);

    const guidanceList = document.createElement("dl");
    addDetail(guidanceList, "সমস্যাটি কী", guidance.problem);
    addDetail(guidanceList, "কারা প্রভাবিত হন", guidance.affects);
    addDetail(guidanceList, "কীভাবে ঠিক করবেন", guidance.fix);
    addCodeExample(guidanceList, guidance.example);

    const impactHeading = document.createElement("dt");
    impactHeading.textContent = "সমস্যার গুরুত্ব";
    const impactText = document.createElement("dd");
    impactText.textContent = impactLabels[violation.impact] || impactLabels.unspecified;
    guidanceList.append(impactHeading, impactText);
    card.appendChild(guidanceList);

    const affectedHeading = document.createElement("h3");
    affectedHeading.textContent = "সমস্যাযুক্ত HTML";
    card.appendChild(affectedHeading);

    const list = document.createElement("ul");
    for (const node of violation.nodes) {
      const item = document.createElement("li");

      const selector = document.createElement("p");
      selector.className = "target";
      selector.textContent = `উপাদানের ঠিকানা: ${node.target.join(", ")}`;

      const html = document.createElement("pre");
      html.className = "affected-html";
      html.textContent = node.html || "HTML দেখানো যায়নি।";

      if (violation.id === "color-contrast" && node.contrast) {
        const contrastDetails = document.createElement("dl");
        addDetail(contrastDetails, "লেখার রঙ", node.contrast.fgColor || "নির্ধারণ করা যায়নি");
        addDetail(contrastDetails, "পটভূমির রঙ", node.contrast.bgColor || "নির্ধারণ করা যায়নি");
        addDetail(
          contrastDetails,
          "বর্তমান কনট্রাস্ট অনুপাত",
          formatContrastRatio(node.contrast.contrastRatio) || "নির্ধারণ করা যায়নি"
        );
        addDetail(
          contrastDetails,
          "প্রয়োজনীয় অনুপাত",
          formatContrastRatio(node.contrast.expectedContrastRatio) || "নির্ধারণ করা যায়নি"
        );
        item.append(selector, contrastDetails, html);
      } else {
        item.append(selector, html);
      }
      list.appendChild(item);
    }

    card.appendChild(list);
    resultsContainer.appendChild(card);
  }

  if (incomplete.length > 0) {
    const card = document.createElement("article");
    card.className = "violation";

    const heading = document.createElement("h2");
    heading.textContent = `কনট্রাস্ট হাতে পরীক্ষা করুন (${toBanglaDigits(incomplete.length)}টি)`;
    card.appendChild(heading);

    for (const group of groupIncompleteByReason(incomplete)) {
      const groupSection = document.createElement("section");
      const groupHeading = document.createElement("h3");
      groupHeading.textContent = `${group.title} (${toBanglaDigits(group.nodes.length)}টি)`;
      const instruction = document.createElement("p");
      instruction.textContent = group.instruction;
      const list = document.createElement("ul");

      for (const node of group.nodes) {
        const item = document.createElement("li");
        const selector = document.createElement("p");
        selector.className = "target";
        selector.textContent = `উপাদানের ঠিকানা: ${node.target.join(", ")}`;

        const html = document.createElement("pre");
        html.className = "affected-html";
        html.textContent = node.html || "HTML দেখানো যায়নি।";
        item.append(selector, html);
        list.appendChild(item);
      }

      groupSection.append(groupHeading, instruction, list);
      card.appendChild(groupSection);
    }
    resultsContainer.appendChild(card);
  }
}

function calculateAutomatedScore(result) {
  const placeholderCount = (result.violations || [])
    .filter((violation) => violation.id === "placeholder-name")
    .reduce((total, violation) => total + violation.nodes.length, 0);

  const passedWeight = (result.passes || []).reduce((total, pass) => {
    const weight = impactWeights[pass.impact] || impactWeights.unspecified;
    const passedCount = pass.id === "label"
      ? Math.max(0, pass.count - placeholderCount)
      : pass.count;
    return total + weight * passedCount;
  }, 0);
  const failedWeight = (result.violations || []).reduce((total, violation) => {
    const weight = impactWeights[violation.impact] || impactWeights.unspecified;
    return total + weight * violation.nodes.length;
  }, 0);
  const checkedWeight = passedWeight + failedWeight;

  return {
    score: checkedWeight === 0 ? null : (100 * passedWeight) / checkedWeight,
    checkedWeight
  };
}

function downloadReport() {
  if (!latestScan) {
    reportStatus.textContent = "প্রথমে পাতা পরীক্ষা করুন।";
    return;
  }

  let objectUrl = null;
  try {
    const answers = getChecklistAnswersForPage(latestScan.pageUrl);
    const reportHtml = buildReportHtml(latestScan, answers);
    const reportBlob = new Blob([reportHtml], { type: "text/html;charset=utf-8" });
    objectUrl = URL.createObjectURL(reportBlob);

    const downloadLink = document.createElement("a");
    downloadLink.href = objectUrl;
    downloadLink.download = `accessibility-report-${latestScan.scannedAt.slice(0, 10)}.html`;
    downloadLink.hidden = true;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    downloadLink.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    reportStatus.textContent = "অ্যাক্সেসিবিলিটি রিপোর্ট ডাউনলোড শুরু হয়েছে।";
  } catch (error) {
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
    }
    console.error("রিপোর্ট তৈরি বা ডাউনলোড করা যায়নি।", error);
    reportStatus.textContent = "রিপোর্ট ডাউনলোড করা যায়নি। আবার চেষ্টা করুন।";
  }
}

function getChecklistAnswersForPage(pageUrl) {
  const storageKey = checklistStoragePrefix + pageUrl;
  let answers = {};

  if (storageKey === checklistStorageKey) {
    answers = checklistAnswers;
  } else {
    const savedAnswers = localStorage.getItem(storageKey);
    if (savedAnswers) {
      const parsedAnswers = JSON.parse(savedAnswers);
      if (!parsedAnswers || typeof parsedAnswers !== "object" || Array.isArray(parsedAnswers)) {
        throw new Error("সংরক্ষিত কীবোর্ড পরীক্ষার উত্তর পড়া যায়নি।");
      }
      answers = parsedAnswers;
    }
  }

  const validAnswers = {};
  for (const name of checklistQuestionNames) {
    if (["pass", "fail", "na"].includes(answers[name])) {
      validAnswers[name] = answers[name];
    }
  }
  return validAnswers;
}

function buildReportHtml(scan, answers) {
  const scoreDetails = calculateAutomatedScore(scan);
  const automatedScoreText = scoreDetails.score === null
    ? "স্কোর নেই—কোনো উপাদান পরীক্ষা করা হয়নি।"
    : `স্বয়ংক্রিয় স্কোর: ${toBanglaDigits(scoreDetails.score.toFixed(1))}/১০০`;
  const checklistCounts = getChecklistCounts(answers);
  const manualScoreText = formatManualChecklistScore(checklistCounts);
  const failedQuestions = checklistQuestionNames.filter((name) => answers[name] === "fail");
  const unansweredQuestions = checklistQuestionNames.filter((name) => !answers[name]);
  const dateText = new Date(scan.scannedAt).toLocaleString("bn-BD");
  const issueSummaryHtml = buildIssueSummaryTable(scan.violations);
  const issueHtml = scan.violations.map((violation) => {
    const guidance = ruleGuidance[violation.id] || {
      title: `অজানা সমস্যা (${violation.id})`,
      problem: "এই নিয়মের জন্য বিস্তারিত ব্যাখ্যা পাওয়া যায়নি।",
      affects: "নির্দিষ্ট প্রভাবের তথ্য পাওয়া যায়নি।",
      fix: "সমস্যাযুক্ত HTML পরীক্ষা করে উপযুক্ত সমাধান নির্ধারণ করুন।",
      example: ""
    };
    const affectedHtml = violation.nodes.map((node) => {
      const target = Array.isArray(node.target) ? node.target.join(", ") : String(node.target || "");
      const contrastDetails = violation.id === "color-contrast" && node.contrast
        ? `<dl>
            ${reportDetail("লেখার রং", node.contrast.fgColor || "নির্ধারণ করা যায়নি")}
            ${reportDetail("পটভূমির রং", node.contrast.bgColor || "নির্ধারণ করা যায়নি")}
            ${reportDetail("বর্তমান কনট্রাস্ট অনুপাত", formatContrastRatio(node.contrast.contrastRatio) || "নির্ধারণ করা যায়নি")}
            ${reportDetail("প্রয়োজনীয় অনুপাত", formatContrastRatio(node.contrast.expectedContrastRatio) || "নির্ধারণ করা যায়নি")}
          </dl>`
        : "";
      return `<li>
        <p><strong>উপাদানের ঠিকানা:</strong> ${escapeHtml(target)}</p>
        ${contrastDetails}
        <pre>${escapeHtml(node.html || "HTML দেখানো যায়নি।")}</pre>
      </li>`;
    }).join("");

    return `<article>
      <h3>${escapeHtml(guidance.title)}</h3>
      ${reportDetail("সমস্যাটি কী", guidance.problem)}
      ${reportDetail("কারা প্রভাবিত হন", guidance.affects)}
      ${reportDetail("কীভাবে ঠিক করবেন", guidance.fix)}
      ${reportDetail("সমস্যার গুরুত্ব", impactLabels[violation.impact] || impactLabels.unspecified)}
      ${guidance.example ? `<p><strong>কোডের উদাহরণ</strong></p><pre>${escapeHtml(guidance.example)}</pre>` : ""}
      <ol>${affectedHtml}</ol>
    </article>`;
  }).join("");

  const manualReviewHtml = buildManualReviewHtml(scan.incomplete);

  const failedList = reportQuestionList(failedQuestions, "ফেল করা প্রশ্ন নেই।");
  const unansweredList = reportQuestionList(unansweredQuestions, "কোনো প্রশ্নের উত্তর বাকি নেই।");

  return `<!doctype html>
<html lang="bn">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>অ্যাক্সেসিবিলিটি পরীক্ষা রিপোর্ট</title>
  <style>
    body { max-width: 900px; margin: 0 auto; padding: 24px; color: #17212b; font: 16px/1.6 sans-serif; }
    article, section { margin: 20px 0; padding: 16px; border: 1px solid #d0d5dd; border-radius: 6px; }
    pre { overflow-wrap: anywhere; white-space: pre-wrap; padding: 12px; background: #f2f4f7; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 8px; border: 1px solid #d0d5dd; text-align: left; }
    dd { margin: 0 0 10px; }
  </style>
</head>
<body>
  <main>
    <h1>অ্যাক্সেসিবিলিটি পরীক্ষা রিপোর্ট</h1>
    <section>
      <h2>সমস্যার সংক্ষিপ্তসার</h2>
      ${issueSummaryHtml}
    </section>
    <section>
      <h2>পরীক্ষিত পাতা</h2>
      ${reportDetail("পাতার শিরোনাম", scan.pageTitle || "শিরোনাম নেই")}
      ${reportDetail("URL", scan.pageUrl)}
      ${reportDetail("পরীক্ষার তারিখ", dateText)}
    </section>
    <section>
      <h2>স্বয়ংক্রিয় স্কোর</h2>
      <p><strong>${escapeHtml(automatedScoreText)}</strong></p>
      ${reportDetail("হিসাব", "স্কোর = ১০০ × (পাস উপাদানের মোট ওজন ÷ (পাস ও ব্যর্থ উপাদানের মোট ওজন)); অতি গুরুতর = ৪, গুরুতর = ৩, মাঝারি = ২, কম = ১। ওজন অনির্ধারিত হলে ১ ধরা হয়। স্কোর এক দশমিক পর্যন্ত দেখানো হয়।")}
      <p>স্বয়ংক্রিয় পরীক্ষা সব সমস্যা খুঁজে পায় না। স্কোর বেশি হলেও সাইটটি অ্যাক্সেসিবল—এমন নিশ্চয়তা নেই।</p>
    </section>
    <section>
      <h2>সমস্যা</h2>
      ${issueHtml || "<p>কোনো সমস্যা পাওয়া যায়নি।</p>"}
    </section>
    <section>
      <h2>হাতে পর্যালোচনা প্রয়োজন (${toBanglaDigits(scan.incomplete.length)}টি)</h2>
      ${manualReviewHtml}
    </section>
    <section>
      <h2>হাতে পরীক্ষার ফল</h2>
      <p><strong>${escapeHtml(manualScoreText)}</strong></p>
      ${reportDetail("হিসাব", manualScoreFormula)}
      <p>পাস: ${toBanglaDigits(checklistCounts.pass)}টি; ফেল: ${toBanglaDigits(checklistCounts.fail)}টি; প্রযোজ্য নয়: ${toBanglaDigits(checklistCounts.notApplicable)}টি; উত্তর বাকি: ${toBanglaDigits(checklistCounts.unanswered)}টি।</p>
      <h3>ফেল করা প্রশ্ন</h3>
      ${failedList}
      <h3>উত্তর বাকি প্রশ্ন</h3>
      ${unansweredList}
    </section>
  </main>
</body>
</html>`;
}

function reportDetail(label, value) {
  return `<dl><dt><strong>${escapeHtml(label)}</strong></dt><dd>${escapeHtml(value)}</dd></dl>`;
}

function reportQuestionList(questionNames, emptyText) {
  if (questionNames.length === 0) {
    return `<p>${escapeHtml(emptyText)}</p>`;
  }

  const items = questionNames.map((name) => {
    const radio = checklistForm.querySelector(`input[type="radio"][name="${name}"]`);
    const question = radio.closest("fieldset").querySelector("legend").textContent;
    return `<li>${escapeHtml(question)}</li>`;
  }).join("");
  return `<ul>${items}</ul>`;
}

function buildIssueSummaryTable(violations) {
  const rows = violations.length > 0
    ? violations.map((violation) => {
      const guidance = ruleGuidance[violation.id];
      const title = guidance ? guidance.title : `অজানা সমস্যা (${violation.id})`;
      return `<tr>
        <td>${escapeHtml(title)}</td>
        <td>${toBanglaDigits(violation.nodes.length)}টি</td>
        <td>${escapeHtml(impactLabels[violation.impact] || impactLabels.unspecified)}</td>
      </tr>`;
    }).join("")
    : '<tr><td colspan="3">কোনো সমস্যা পাওয়া যায়নি।</td></tr>';

  return `<table>
    <thead><tr><th scope="col">সমস্যার ধরন</th><th scope="col">সংখ্যা</th><th scope="col">গুরুত্ব</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>`;
}

function buildManualReviewHtml(incomplete) {
  if (incomplete.length === 0) {
    return "<p>হাতে পর্যালোচনার জন্য কোনো অসম্পূর্ণ ফল নেই।</p>";
  }

  return groupIncompleteByReason(incomplete).map((group) => {
    const items = group.nodes.map((node) => {
      const target = Array.isArray(node.target) ? node.target.join(", ") : String(node.target || "");
      return `<li>
        <p><strong>উপাদানের ঠিকানা:</strong> ${escapeHtml(target)}</p>
        <pre>${escapeHtml(node.html || "HTML দেখানো যায়নি।")}</pre>
      </li>`;
    }).join("");

    return `<section>
      <h3>${escapeHtml(group.title)} (${toBanglaDigits(group.nodes.length)}টি)</h3>
      <p>${escapeHtml(group.instruction)}</p>
      <ul>${items}</ul>
    </section>`;
  }).join("");
}

function escapeHtml(value) {
  const entities = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;"
  };
  return String(value).replace(/[&<>"']/g, (character) => entities[character]);
}

function updateChecklistSummary() {
  const counts = getChecklistCounts();

  manualChecklistSummary.textContent =
    `পাস: ${toBanglaDigits(counts.pass)}টি, ফেল: ${toBanglaDigits(counts.fail)}টি, ` +
    `প্রযোজ্য নয়: ${toBanglaDigits(counts.notApplicable)}টি; ` +
    `এখনও উত্তর বাকি: ${toBanglaDigits(counts.unanswered)}টি। ` +
    formatManualChecklistScore(counts);
}

function calculateManualChecklistScore(counts) {
  const scoredAnswers = counts.pass + counts.fail;
  return scoredAnswers === 0 ? null : (100 * counts.pass) / scoredAnswers;
}

function formatManualChecklistScore(counts) {
  const score = calculateManualChecklistScore(counts);
  return score === null
    ? "হাতে পরীক্ষার স্কোর নেই—এখনও কোনো পাস বা ফেল উত্তর নেই।"
    : `হাতে পরীক্ষার স্কোর: ${toBanglaDigits(score.toFixed(1))}/১০০`;
}

function getChecklistCounts(answers = checklistAnswers) {
  const countAnswers = (value) => checklistQuestionNames
    .filter((name) => answers[name] === value)
    .length;
  const pass = countAnswers("pass");
  const fail = countAnswers("fail");
  const notApplicable = countAnswers("na");

  return {
    pass,
    fail,
    notApplicable,
    unanswered: checklistQuestionNames.length - pass - fail - notApplicable
  };
}

function addDetail(list, label, text) {
  const term = document.createElement("dt");
  term.textContent = label;
  const description = document.createElement("dd");
  description.textContent = text;
  list.append(term, description);
}

function addCodeExample(list, example) {
  const term = document.createElement("dt");
  term.textContent = "কোডের উদাহরণ";
  const description = document.createElement("dd");
  const code = document.createElement("code");
  code.textContent = example;
  description.appendChild(code);
  list.append(term, description);
}
