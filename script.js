const story = document.querySelector("#story");
const scene = document.querySelector("#scene");
const art = document.querySelector("#art");
const target = document.querySelector("#target");
const line = document.querySelector("#line");
const hint = document.querySelector("#hint");
const replay = document.querySelector("#replay");

const frames = {
  driving: {
    file: "tigo driving.png",
    alt: "Tigo drives his black Nissan 370Z through Tokyo at night."
  },
  mirror: {
    file: "rearview mirror.png",
    alt: "A police cruiser fills Tigo's rearview mirror."
  },
  roadside: {
    file: "police coming.png",
    alt: "A gorilla police officer approaches the parked Nissan."
  },
  conversation: {
    file: "conversation.png",
    alt: "Tigo rests one paw on the window while the officer looks down at him."
  },
  argue: {
    file: "tigo argue.png",
    alt: "Tigo turns one paw upward and gives the officer an innocent look."
  },
  pedal: {
    file: "gaspedal.png",
    alt: "Tigo's left foot is on the clutch and his right foot is on the gas."
  },
  escape: {
    file: "tigo escape.png",
    alt: "Tigo shifts gears and drives away. The officer is left holding the ticket."
  }
};

// Preload the illustrations and keep their original proportions.
for (const frame of Object.values(frames)) {
  frame.image = new Image();
  frame.image.src = "./pictures/" + frame.file;
}

let currentFrame = frames.driving;
let focusX = 0.5;
let focusY = 0.5;

// The picture and its hotspot scale together.
// On narrow screens, the crop follows the active object.
function fitScene() {
  const image = currentFrame.image;
  const ratio = image.naturalWidth > 0
    ? image.naturalWidth / image.naturalHeight
    : 16 / 9;

  const width = Math.max(story.clientWidth, story.clientHeight * ratio);
  const height = width / ratio;

  scene.style.width = width + "px";
  scene.style.height = height + "px";
  scene.style.left = (story.clientWidth - width) * focusX + "px";
  scene.style.top = (story.clientHeight - height) * focusY + "px";
}

window.addEventListener("resize", fitScene);
art.addEventListener("load", fitScene);

// Change the illustration and clear the previous caption.
function showFrame(name, caption = "") {
  currentFrame = frames[name];
  scene.dataset.scene = name;

  focusX = 0.5;
  focusY = 0.5;

  art.classList.remove("zoom-in");
  art.src = currentFrame.image.src;
  art.alt = currentFrame.alt;

  target.hidden = true;
  hint.textContent = "";
  line.textContent = caption;

  fitScene();
}

// Position one clickable area over an object in the artwork.
// A button can have an accessible label even with no visible hint.
function setHotspot(label, x, y, width, height, action, visibleHint = label) {
  focusX = x / 100;
  focusY = y / 100;
  fitScene();

  target.style.left = x + "%";
  target.style.top = y + "%";
  target.style.width = width + "%";
  target.style.height = height + "%";

  target.setAttribute("aria-label", label);
  hint.textContent = visibleHint;
  target.hidden = false;

  target.onclick = () => {
    target.hidden = true;
    hint.textContent = "";
    action();
  };
}

// Opening: the viewer looks in the rearview mirror.
function startStory() {
  replay.hidden = true;
  showFrame("driving", "tokyo night driving...");

  setHotspot(
    "Click the rearview mirror",
    52.6, 28, 8, 5,
    lookInMirror,
    "(click the rearview mirror)"
  );
}

function lookInMirror() {
  line.textContent = "";
  art.classList.add("zoom-in");

  setTimeout(() => {
    showFrame("mirror");
    setTimeout(showRoadside, 2200);
  }, 550);
}

// Roadside: click the closed driver's window.
function showRoadside() {
  showFrame("roadside");

  setHotspot(
    "Click the driver's window.",
    54.5, 37, 7, 9,
    showConversation
  );
}

// Dialogue: click the officer, then click Tigo.
function showConversation() {
  showFrame("conversation");

  setTimeout(() => {
    setHotspot("Click the officer.", 74, 24, 12, 23, officerSpeaks);
  }, 1000);
}

function officerSpeaks() {
  line.textContent =
    "Officer: “A hundred miles an hour. That’s a thousand-dollar fine.”";

  setHotspot("Hear Tigo's reply", 46, 49, 12, 15, tigoReplies, "");
}

// Tigo changes pose at the same moment his reply appears.
function tigoReplies() {
  showFrame("argue", "I wasn’t speeding…");
  setTimeout(showPedal, 2200);
}

// The pedal scene waits here until the viewer clicks.
function showPedal() {
  showFrame("pedal");

  setHotspot(
    "Click the gas pedal.",
    87, 23, 10, 24,
    showEscape
  );
}

// The punchline belongs to the getaway image.
function showEscape() {
  showFrame("escape", "I just tapped the gas a few more times.");
  replay.hidden = false;
  replay.focus();
}

replay.addEventListener("click", startStory);
startStory();