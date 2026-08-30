
/* =========================================================
   SONIC // THRIVE
   Interactive sound visualization
   ========================================================= */


/* =========================================================
   GET HTML ELEMENTS
   ========================================================= */

const canvas = document.getElementById("soundCanvas");
const ctx = canvas.getContext("2d");

const frequencySlider = document.getElementById("frequency");
const amplitudeSlider = document.getElementById("amplitude");
const speedSlider = document.getElementById("speed");

const frequencyValue = document.getElementById("frequencyValue");
const frequencyDisplay = document.getElementById("frequencyDisplay");
const amplitudeDisplay = document.getElementById("amplitudeDisplay");
const speedDisplay = document.getElementById("speedDisplay");

const playBtn = document.getElementById("playBtn");
const resetBtn = document.getElementById("resetBtn");

const waveStatus = document.getElementById("waveStatus");

const explainBtn = document.getElementById("explainBtn");
const aiExplanation = document.getElementById("aiExplanation");

const textSizeBtn = document.getElementById("textSizeBtn");
const contrastBtn = document.getElementById("contrastBtn");
const motionBtn = document.getElementById("motionBtn");

const presetCards = document.querySelectorAll(".preset-card");


/* =========================================================
   VARIABLES
   ========================================================= */

let frequency = 440;
let amplitude = 60;
let animationSpeed = 1;

let animationTime = 0;

let isPlaying = false;

let animationFrame;


/* =========================================================
   AUDIO VARIABLES
   ========================================================= */

let audioContext = null;
let oscillator = null;
let gainNode = null;


/* =========================================================
   CANVAS SETUP
   ========================================================= */

function resizeCanvas() {

    const rect = canvas.getBoundingClientRect();

    const pixelRatio = window.devicePixelRatio || 1;

    canvas.width = rect.width * pixelRatio;
    canvas.height = rect.height * pixelRatio;

    ctx.setTransform(
        pixelRatio,
        0,
        0,
        pixelRatio,
        0,
        0
    );
}


window.addEventListener(
    "resize",
    resizeCanvas
);

resizeCanvas();


/* =========================================================
   DRAW BACKGROUND GRID
   ========================================================= */

function drawGrid(width, height) {

    ctx.save();

    ctx.strokeStyle = "rgba(255,255,255,0.045)";
    ctx.lineWidth = 1;

    const gridSize = 35;

    for (
        let x = 0;
        x <= width;
        x += gridSize
    ) {

        ctx.beginPath();

        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);

        ctx.stroke();
    }


    for (
        let y = 0;
        y <= height;
        y += gridSize
    ) {

        ctx.beginPath();

        ctx.moveTo(0, y);
        ctx.lineTo(width, y);

        ctx.stroke();
    }

    ctx.restore();
}


/* =========================================================
   DRAW CENTER LINE
   ========================================================= */

function drawCenterLine(width, height) {

    ctx.save();

    ctx.strokeStyle =
        "rgba(255,255,255,0.12)";

    ctx.lineWidth = 1;

    ctx.setLineDash([5, 8]);

    ctx.beginPath();

    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);

    ctx.stroke();

    ctx.restore();
}


/* =========================================================
   DRAW SOUND WAVE
   ========================================================= */

function drawWave() {

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    ctx.clearRect(
        0,
        0,
        width,
        height
    );


    /* -----------------------------------------
       BACKGROUND
       ----------------------------------------- */

    drawGrid(width, height);

    drawCenterLine(width, height);


    /* -----------------------------------------
       WAVE SETTINGS
       ----------------------------------------- */

    const centerY =
        height / 2;

    const waveAmplitude =
        (amplitude / 100) *
        (height * 0.35);

    const visualFrequency =
        1.5 +
        (frequency / 1000) * 7;


    /* -----------------------------------------
       AIR MOLECULES
       ----------------------------------------- */

    const moleculeCount = 70;

    const spacing =
        width / moleculeCount;


    ctx.save();

    for (
        let i = 0;
        i < moleculeCount;
        i++
    ) {

        const baseX =
            i * spacing;


        /*
           The wave controls how much
           each molecule moves.

           This gives the impression
           that the sound wave is
           travelling through air.
        */

        const waveAngle =
            (i / moleculeCount) *
            Math.PI *
            2 *
            visualFrequency;


        const compression =
            Math.sin(
                waveAngle +
                animationTime
            );


        const x =
            baseX +
            compression *
            10 *
            (amplitude / 100);


        const y =
            centerY +
            Math.sin(
                waveAngle +
                animationTime
            ) *
            waveAmplitude *
            0.15;


        const size =
            2.5 +
            (amplitude / 100) * 2;


        ctx.beginPath();

        ctx.arc(
            x,
            y,
            size,
            0,
            Math.PI * 2
        );


        ctx.fillStyle =
            "rgba(255,255,255,0.55)";

        ctx.fill();
    }

    ctx.restore();


    /* -----------------------------------------
       MAIN SOUND WAVE
       ----------------------------------------- */

    ctx.save();

    ctx.shadowBlur = 25;

    ctx.shadowColor =
        "rgba(0,229,255,0.8)";

    ctx.strokeStyle =
        "#00e5ff";

    ctx.lineWidth = 3;

    ctx.beginPath();


    for (
        let x = 0;
        x <= width;
        x += 2
    ) {

        const normalizedX =
            x / width;


        const angle =
            normalizedX *
            Math.PI *
            2 *
            visualFrequency;


        const y =
            centerY +
            Math.sin(
                angle +
                animationTime
            ) *
            waveAmplitude;


        if (x === 0) {

            ctx.moveTo(
                x,
                y
            );

        } else {

            ctx.lineTo(
                x,
                y
            );
        }
    }


    ctx.stroke();

    ctx.restore();


    /* -----------------------------------------
       SECONDARY WAVE
       ----------------------------------------- */

    ctx.save();

    ctx.strokeStyle =
        "rgba(124,92,255,0.4)";

    ctx.lineWidth = 1.5;

    ctx.beginPath();


    for (
        let x = 0;
        x <= width;
        x += 3
    ) {

        const normalizedX =
            x / width;


        const angle =
            normalizedX *
            Math.PI *
            2 *
            visualFrequency;


        const y =
            centerY +
            Math.sin(
                angle +
                animationTime * 0.7
            ) *
            waveAmplitude *
            0.45;


        if (x === 0) {

            ctx.moveTo(
                x,
                y
            );

        } else {

            ctx.lineTo(
                x,
                y
            );
        }
    }


    ctx.stroke();

    ctx.restore();


    /* -----------------------------------------
       ANIMATION
       ----------------------------------------- */

    if (
        !document.body.classList.contains(
            "reduce-motion"
        )
    ) {

        animationTime +=
            0.025 *
            animationSpeed;
    }


    animationFrame =
        requestAnimationFrame(
            drawWave
        );
}


/* Start visualization */

drawWave();


/* =========================================================
   UPDATE DISPLAY VALUES
   ========================================================= */

function updateDisplays() {

    frequencyValue.textContent =
        `${frequency} Hz`;

    frequencyDisplay.textContent =
        `${frequency} Hz`;

    amplitudeDisplay.textContent =
        `${amplitude}%`;

    speedDisplay.textContent =
        `${Number(animationSpeed).toFixed(1)}×`;
}


/* =========================================================
   FREQUENCY CONTROL
   ========================================================= */

frequencySlider.addEventListener(
    "input",
    function () {

        frequency =
            Number(this.value);

        updateDisplays();

        updateAIExplanation();

        if (isPlaying) {

            updateOscillator();
        }
    }
);


/* =========================================================
   AMPLITUDE CONTROL
   ========================================================= */

amplitudeSlider.addEventListener(
    "input",
    function () {

        amplitude =
            Number(this.value);

        updateDisplays();

        updateAIExplanation();

        if (gainNode) {

            gainNode.gain.setTargetAtTime(
                amplitude / 100,
                audioContext.currentTime,
                0.02
            );
        }
    }
);


/* =========================================================
   SPEED CONTROL
   ========================================================= */

speedSlider.addEventListener(
    "input",
    function () {

        animationSpeed =
            Number(this.value);

        updateDisplays();

        updateAIExplanation();
    }
);


/* =========================================================
   AUDIO
   ========================================================= */

function startAudio() {

    if (!audioContext) {

        audioContext =
            new (
                window.AudioContext ||
                window.webkitAudioContext
            )();
    }


    if (audioContext.state === "suspended") {

        audioContext.resume();
    }


    oscillator =
        audioContext.createOscillator();

    gainNode =
        audioContext.createGain();


    oscillator.type = "sine";

    oscillator.frequency.value =
        frequency;


    gainNode.gain.value =
        0;


    oscillator.connect(gainNode);

    gainNode.connect(
        audioContext.destination
    );


    oscillator.start();


    gainNode.gain.linearRampToValueAtTime(
        amplitude / 100 * 0.12,
        audioContext.currentTime + 0.05
    );


    isPlaying = true;

    waveStatus.textContent =
        "PLAYING";

    playBtn.textContent =
        "■ Stop Sound";
}


/* =========================================================
   STOP AUDIO
   ========================================================= */

function stopAudio() {

    if (!oscillator || !gainNode) {

        return;
    }


    const now =
        audioContext.currentTime;


    gainNode.gain.cancelScheduledValues(now);

    gainNode.gain.setValueAtTime(
        gainNode.gain.value,
        now
    );

    gainNode.gain.linearRampToValueAtTime(
        0,
        now + 0.05
    );


    setTimeout(
        function () {

            try {

                oscillator.stop();

            } catch (error) {

                /* Already stopped */

            }

            oscillator =
                null;

            gainNode =
                null;

        },
        100
    );


    isPlaying = false;

    waveStatus.textContent =
        "READY";

    playBtn.textContent =
        "▶ Play Sound";
}


/* =========================================================
   UPDATE OSCILLATOR FREQUENCY
   ========================================================= */

function updateOscillator() {

    if (
        oscillator &&
        audioContext
    ) {

        oscillator.frequency.setTargetAtTime(
            frequency,
            audioContext.currentTime,
            0.02
        );
    }
}


/* =========================================================
   PLAY BUTTON
   ========================================================= */

playBtn.addEventListener(
    "click",
    function () {

        if (!isPlaying) {

            startAudio();

        } else {

            stopAudio();
        }
    }
);


/* =========================================================
   RESET
   ========================================================= */

resetBtn.addEventListener(
    "click",
    function () {

        frequency = 440;

        amplitude = 60;

        animationSpeed = 1;


        frequencySlider.value =
            frequency;

        amplitudeSlider.value =
            amplitude;

        speedSlider.value =
            animationSpeed;


        if (isPlaying) {

            stopAudio();
        }


        updateDisplays();

        updateAIExplanation();

        waveStatus.textContent =
            "READY";
    }
);

/* =========================================================
   SMART PRESET SOUNDS
   ========================================================= */

presetCards.forEach(
    function (card) {

        card.addEventListener(
            "click",
            function () {

                const selectedFrequency =
                    Number(
                        this.dataset.frequency
                    );


                /* Remove active state */

                presetCards.forEach(
                    function (item) {

                        item.classList.remove(
                            "active"
                        );

                    }
                );


                /* Activate selected card */

                this.classList.add(
                    "active"
                );


                /* Update frequency */

                frequency =
                    selectedFrequency;

                frequencySlider.value =
                    selectedFrequency;


                updateDisplays();

                updateAIExplanation();


                /* Move user to visualizer */

                document
                    .getElementById("visualizer")
                    .scrollIntoView({
                        behavior: "smooth",
                        block: "center"
                    });


                /* Update audio if playing */

                if (isPlaying) {

                    updateOscillator();

                }

            }
        );

    }
);

/* =========================================================
   AI EXPLANATION
   ========================================================= */


function updateAIExplanation() {

    let frequencyDescription = "";

    let amplitudeDescription = "";


    /* ---------- FREQUENCY ---------- */

    if (frequency < 150) {

        frequencyDescription =
            "This is a low-frequency wave. " +
            "The cycles are spread farther apart, " +
            "which creates a deeper-sounding tone.";

    }

    else if (frequency < 350) {

        frequencyDescription =
            "This sits in a lower frequency range " +
            "commonly found in deeper human voices.";

    }

    else if (frequency < 600) {

        frequencyDescription =
            "This is a medium-frequency wave. " +
            "At 440 Hz, it corresponds to the musical " +
            "note A used for tuning instruments.";

    }

    else {

        frequencyDescription =
            "This is a high-frequency wave. " +
            "More cycles are packed into the same " +
            "visual distance, producing a higher tone.";
    }


    /* ---------- AMPLITUDE ---------- */

    if (amplitude < 30) {

        amplitudeDescription =
            "The small amplitude represents a quieter sound.";

    }

    else if (amplitude < 70) {

        amplitudeDescription =
            "The medium amplitude represents a moderate sound level.";

    }

    else {

        amplitudeDescription =
            "The large amplitude represents a stronger sound wave.";
    }


    /* ---------- FINAL EXPLANATION ---------- */

    const explanation =
        `Your wave is ${frequency} Hz with ` +
        `${amplitude}% amplitude. ` +
        `${frequencyDescription} ` +
        `${amplitudeDescription} ` +
        `The animation is running at ` +
        `${Number(animationSpeed).toFixed(1)}× speed.`;


    aiExplanation.textContent =
        explanation;
}
/* =========================================================
   EXPLAIN BUTTON
   ========================================================= */

explainBtn.addEventListener(
    "click",
    function () {

        updateAIExplanation();

        aiExplanation.classList.remove(
            "explanation-highlight"
        );


        /*
           Small visual feedback.
        */

        void aiExplanation.offsetWidth;

        aiExplanation.classList.add(
            "explanation-highlight"
        );
    }
);


/* =========================================================
   ACCESSIBILITY: LARGE TEXT
   ========================================================= */

textSizeBtn.addEventListener(
    "click",
    function () {

        document.body.classList.toggle(
            "large-text"
        );
    }
);


/* =========================================================
   ACCESSIBILITY: HIGH CONTRAST
   ========================================================= */

contrastBtn.addEventListener(
    "click",
    function () {

        document.body.classList.toggle(
            "high-contrast"
        );
    }
);


/* =========================================================
   ACCESSIBILITY: REDUCE MOTION
   ========================================================= */

motionBtn.addEventListener(
    "click",
    function () {

        document.body.classList.toggle(
            "reduce-motion"
        );
    }
);


/* =========================================================
   KEYBOARD ACCESSIBILITY
   ========================================================= */

document.addEventListener(
    "keydown",
    function (event) {

        /*
           Spacebar controls the sound
           when the user isn't typing.
        */

        if (
            event.code === "Space" &&
            event.target.tagName !== "INPUT" &&
            event.target.tagName !== "TEXTAREA"
        ) {

            event.preventDefault();

            if (!isPlaying) {

                startAudio();

            } else {

                stopAudio();
            }
        }
    }
);


/* =========================================================
   INITIAL STATE
   ========================================================= */

updateDisplays();

updateAIExplanation();


/* =========================================================
   PAGE LOAD MESSAGE
   ========================================================= */

console.log(
    "SONIC // THRIVE initialized successfully."
);

/* =========================================================
   "WHAT AM I SEEING?" LEARNING MODE
   ========================================================= */

const waveTopicButtons =
    document.querySelectorAll(
        ".wave-topic-btn"
    );

const waveInfoText =
    document.getElementById(
        "waveInfoText"
    );


const waveTopics = {

    overview:
        "This visualization shows how air particles respond when a sound wave travels through them. The glowing line represents the wave pattern, while the particles represent molecules in the air.",

    compression:
        "Compression is the part of a sound wave where air molecules are pushed closer together. This creates a region of higher air pressure.",

    rarefaction:
        "Rarefaction is the part of a sound wave where air molecules are spread farther apart. This creates a region of lower air pressure.",

    amplitude:
        "Amplitude describes how large the wave is. A larger amplitude represents a stronger pressure variation and generally corresponds to a louder sound."
};


waveTopicButtons.forEach(
    function (button) {

        button.addEventListener(
            "click",
            function () {

                const topic =
                    this.dataset.topic;


                /* Remove active state */

                waveTopicButtons.forEach(
                    function (item) {

                        item.classList.remove(
                            "active"
                        );

                    }
                );


                /* Activate selected topic */

                this.classList.add(
                    "active"
                );


                /* Change explanation */

                waveInfoText.textContent =
                    waveTopics[topic];


                /* Animation */

                waveInfoText.classList.remove(
                    "explanation-highlight"
                );

                void waveInfoText.offsetWidth;

                waveInfoText.classList.add(
                    "explanation-highlight"
                );

            }
        );

    }
);

/* =========================================================
   INTERACTIVE SOUND JOURNEY
   ========================================================= */

const journeyNodes =
    document.querySelectorAll(
        ".journey-node"
    );

const journeyPulse =
    document.getElementById(
        "journeyPulse"
    );

const journeyTitle =
    document.getElementById(
        "journeyTitle"
    );

const journeyText =
    document.getElementById(
        "journeyText"
    );

const startJourneyBtn =
    document.getElementById(
        "startJourneyBtn"
    );

const resetJourneyBtn =
    document.getElementById(
        "resetJourneyBtn"
    );


/* ---------- JOURNEY INFORMATION ---------- */

const journeyStages = {

    source: {

        title: "Vibration",

        text:
            "A vibrating object creates changes in the pressure of the surrounding air."

    },


    air: {

        title: "Air",

        text:
            "The pressure changes travel through the air as a mechanical sound wave."

    },


    ear: {

        title: "Your Ear",

        text:
            "When the wave reaches your ear, it makes your eardrum vibrate."

    },


    brain: {

        title: "Your Brain",

        text:
            "Your nervous system processes those vibrations and your brain interprets them as sound."

    }

};


/* ---------- SHOW STAGE ---------- */

function showJourneyStage(stage) {

    const information =
        journeyStages[stage];


    if (!information) {

        return;
    }


    journeyTitle.textContent =
        information.title;


    journeyText.textContent =
        information.text;


    journeyNodes.forEach(
        function (node) {

            node.classList.remove(
                "active"
            );

        }
    );


    const selectedNode =
        document.querySelector(
            `.journey-node[data-stage="${stage}"]`
        );


    if (selectedNode) {

        selectedNode.classList.add(
            "active"
        );
    }


    journeyText.classList.remove(
        "explanation-highlight"
    );

    void journeyText.offsetWidth;

    journeyText.classList.add(
        "explanation-highlight"
    );
}


/* ---------- NODE CLICK ---------- */

journeyNodes.forEach(
    function (node) {

        node.addEventListener(
            "click",
            function () {

                const stage =
                    this.dataset.stage;

                showJourneyStage(stage);

            }
        );

    }
);


/* ---------- START JOURNEY ---------- */

startJourneyBtn.addEventListener(
    "click",
    function () {

        journeyPulse.classList.remove(
            "traveling"
        );


        /*
           Restart the CSS animation.
        */

        void journeyPulse.offsetWidth;


        journeyPulse.classList.add(
            "traveling"
        );


        /*
           Move through the four stages
           while the pulse travels.
        */

        showJourneyStage("source");


        setTimeout(
            function () {

                showJourneyStage("air");

            },
            1100
        );


        setTimeout(
            function () {

                showJourneyStage("ear");

            },
            2200
        );


        setTimeout(
            function () {

                showJourneyStage("brain");

            },
            3300
        );

    }
);


/* ---------- RESET JOURNEY ---------- */

resetJourneyBtn.addEventListener(
    "click",
    function () {

        journeyPulse.classList.remove(
            "traveling"
        );


        showJourneyStage(
            "source"
        );

    }
);
/* =========================================================
   SOUND LAB
   ========================================================= */

const labCards =
    document.querySelectorAll(
        ".lab-card"
    );

const labFrequency =
    document.getElementById(
        "labFrequency"
    );

const labPitch =
    document.getElementById(
        "labPitch"
    );

const labWavelength =
    document.getElementById(
        "labWavelength"
    );


labCards.forEach(
    function (card) {

        card.addEventListener(
            "click",
            function () {

                const selectedFrequency =
                    Number(
                        this.dataset.frequency
                    );


                /* Active card */

                labCards.forEach(
                    function (item) {

                        item.classList.remove(
                            "active"
                        );

                    }
                );

                this.classList.add(
                    "active"
                );


                /* Update main visualizer */

                frequency =
                    selectedFrequency;

                frequencySlider.value =
                    selectedFrequency;

                updateDisplays();

                updateAIExplanation();


                /* Calculate wavelength */

                const speedOfSound =
                    343;

                const wavelength =
                    speedOfSound /
                    selectedFrequency;


                /* Determine pitch */

                let pitch =
                    "MEDIUM";

                if (
                    selectedFrequency < 250
                ) {

                    pitch = "LOW";

                } else if (
                    selectedFrequency > 600
                ) {

                    pitch = "HIGH";
                }


                /* Update lab */

                labFrequency.textContent =
                    `${selectedFrequency} Hz`;

                labPitch.textContent =
                    pitch;

                labWavelength.textContent =
                    `≈ ${wavelength.toFixed(2)} m`;


                /* Update audio */

                if (isPlaying) {

                    updateOscillator();
                }


                /* Scroll to visualizer */

                document
                    .getElementById("visualizer")
                    .scrollIntoView({
                        behavior: "smooth",
                        block: "center"
                    });

            }
        );

    }
);


/* Default selected lab card */

if (labCards.length > 1) {

    labCards[1].classList.add(
        "active"
    );
}

