
document.addEventListener("DOMContentLoaded", () => {

    /* =====================================
       ELEMENTS
    ===================================== */

    const openButton = document.getElementById("openInvitation");
    const landingPage = document.getElementById("landingPage");
    const mainInvitation = document.getElementById("mainInvitation");

    const audio = document.getElementById("backgroundMusic");
    const musicControl = document.getElementById("musicControl");
    const musicToggle = document.getElementById("musicToggle");
    const musicIcon = document.getElementById("musicIcon");

    let countdownInterval = null;
    let petalInterval = null;

    let autoScrollTimer = null;
    let hasUserScrolled = false;
    let hasAutoScrolled = false;

    /* =====================================
   AUTO SCROLL HINT
===================================== */

    function startAutoScrollHint() {

        // Do not repeat the automatic scroll
        if (hasAutoScrolled) return;

        hasUserScrolled = false;

        // Clear any previous timer
        clearTimeout(autoScrollTimer);

        // Detect whether the visitor starts scrolling
        const cancelAutoScroll = () => {

            hasUserScrolled = true;

            clearTimeout(autoScrollTimer);

            window.removeEventListener("scroll", cancelAutoScroll);
            window.removeEventListener("touchmove", cancelAutoScroll);
            window.removeEventListener("wheel", cancelAutoScroll);

        };

        window.addEventListener("scroll", cancelAutoScroll, { passive: true });
        window.addEventListener("touchmove", cancelAutoScroll, { passive: true });
        window.addEventListener("wheel", cancelAutoScroll, { passive: true });

        // Wait 5 seconds before showing the scroll hint
        autoScrollTimer = setTimeout(() => {

            if (hasUserScrolled || hasAutoScrolled) return;

            hasAutoScrolled = true;

            window.scrollBy({
                top: 170,
                behavior: "smooth"
            });

            // Remove listeners after the automatic scroll
            window.removeEventListener("scroll", cancelAutoScroll);
            window.removeEventListener("touchmove", cancelAutoScroll);
            window.removeEventListener("wheel", cancelAutoScroll);

        }, 5000);

    }


    /* =====================================
       1. OPEN INVITATION
    ===================================== */

    openButton.addEventListener("click", async () => {

        landingPage.hidden = true;
        mainInvitation.hidden = false;

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

        // Gently hint that more invitation content is below
        startAutoScrollHint();

        initializeCalendar();
        initializeCountdown();
        initializeScratchCard();
        initializePetals();

        // Show music control only after opening
        musicControl.hidden = false;

        // Start music after user's click
        try {

            await audio.play();

            updateMusicButton(true);

        } catch (error) {

            console.warn("Music autoplay was blocked:", error);

            updateMusicButton(false);

        }

    });


    /* =====================================
       2. MUSIC PLAY / PAUSE
    ===================================== */

    function updateMusicButton(isPlaying) {

        musicIcon.textContent = isPlaying ? "Ⅱ" : "▶";

        musicToggle.setAttribute(
            "aria-label",
            isPlaying ? "Pause background music" : "Play background music"
        );

        musicToggle.title = isPlaying ? "Pause music" : "Play music";

        musicToggle.classList.toggle("playing", isPlaying);

    }


    musicToggle.addEventListener("click", async () => {

        if (audio.paused) {

            try {

                await audio.play();

                updateMusicButton(true);

            } catch (error) {

                console.error("Unable to play music:", error);

                updateMusicButton(false);

            }

        } else {

            audio.pause();

            updateMusicButton(false);

        }

    });


    audio.addEventListener("play", () => {
        updateMusicButton(true);
    });

    audio.addEventListener("pause", () => {
        updateMusicButton(false);
    });


    /* =====================================
       3. DECEMBER 2026 CALENDAR
    ===================================== */

    function initializeCalendar() {

        const calendarDays = document.getElementById("calendarDays");

        if (calendarDays.dataset.initialized === "true") return;

        calendarDays.dataset.initialized = "true";

        const year = 2026;
        const month = 11; // December

        const firstDay = new Date(year, month, 1).getDay();

        const totalDays = new Date(year, month + 1, 0).getDate();

        // Empty spaces before December 1
        for (let i = 0; i < firstDay; i++) {

            const empty = document.createElement("span");

            calendarDays.appendChild(empty);

        }

        // Generate all dates
        for (let day = 1; day <= totalDays; day++) {

            const dayElement = document.createElement("div");

            dayElement.classList.add("calendar-day");

            const number = document.createElement("span");

            number.textContent = day;

            dayElement.appendChild(number);

            // Highlight 27 December with visible number
            if (day === 27) {

                dayElement.classList.add("heart-day");

                dayElement.setAttribute(
                    "aria-label",
                    "Wedding day: 27 December 2026"
                );

            }

            calendarDays.appendChild(dayElement);

        }

    }


    /* =====================================
       4. LIVE COUNTDOWN
    ===================================== */

    function initializeCountdown() {

        if (countdownInterval) return;

        // Sunday, 27 December 2026, 11:00 AM IST
        const weddingDate = new Date(
            "2026-12-27T11:00:00+05:30"
        ).getTime();

        const daysElement = document.getElementById("days");
        const hoursElement = document.getElementById("hours");
        const minutesElement = document.getElementById("minutes");
        const secondsElement = document.getElementById("seconds");

        function updateCountdown() {

            const difference = weddingDate - Date.now();

            if (difference <= 0) {

                daysElement.textContent = "00";
                hoursElement.textContent = "00";
                minutesElement.textContent = "00";
                secondsElement.textContent = "00";

                clearInterval(countdownInterval);

                countdownInterval = null;

                return;

            }

            const days = Math.floor(
                difference / (1000 * 60 * 60 * 24)
            );

            const hours = Math.floor(
                (difference / (1000 * 60 * 60)) % 24
            );

            const minutes = Math.floor(
                (difference / (1000 * 60)) % 60
            );

            const seconds = Math.floor(
                (difference / 1000) % 60
            );

            daysElement.textContent = String(days).padStart(2, "0");

            hoursElement.textContent = String(hours).padStart(2, "0");

            minutesElement.textContent = String(minutes).padStart(2, "0");

            secondsElement.textContent = String(seconds).padStart(2, "0");

        }

        updateCountdown();

        countdownInterval = setInterval(updateCountdown, 1000);

    }


    /* =====================================
       5. GOLDEN SCRATCH CARD
    ===================================== */

    function initializeScratchCard() {

        const canvas = document.getElementById("scratchCanvas");

        if (canvas.dataset.initialized === "true") return;

        canvas.dataset.initialized = "true";

        const ctx = canvas.getContext("2d", {
            willReadFrequently: true
        });

        let isScratching = false;
        let scratched = false;

        function setupCanvas() {

            const rect = canvas.getBoundingClientRect();

            const dpr = Math.min(window.devicePixelRatio || 1, 2);

            canvas.width = Math.round(rect.width * dpr);

            canvas.height = Math.round(rect.height * dpr);

            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            // Golden gradient
            const gradient = ctx.createLinearGradient(
                0, 0, rect.width, rect.height
            );

            gradient.addColorStop(0, "#8e713d");
            gradient.addColorStop(0.25, "#d8bd79");
            gradient.addColorStop(0.5, "#f2df9d");
            gradient.addColorStop(0.75, "#b69a60");
            gradient.addColorStop(1, "#e4cb88");

            ctx.fillStyle = gradient;

            ctx.fillRect(0, 0, rect.width, rect.height);

            // Glitter particles
            for (let i = 0; i < 450; i++) {

                const x = Math.random() * rect.width;

                const y = Math.random() * rect.height;

                const radius = Math.random() * 1.8;

                ctx.beginPath();

                ctx.arc(x, y, radius, 0, Math.PI * 2);

                ctx.fillStyle = Math.random() > 0.5
                    ? "rgba(255,255,255,0.8)"
                    : "rgba(120,85,35,0.5)";

                ctx.fill();

            }

            // Scratch text
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";

            ctx.fillStyle = "#fffaf0";

            ctx.font = "600 13px Montserrat";

            ctx.fillText(
                "SCRATCH HERE",
                rect.width / 2,
                rect.height / 2 - 10
            );

            ctx.font = "26px serif";

            ctx.fillText(
                "✧",
                rect.width / 2,
                rect.height / 2 + 25
            );

        }


        function getPosition(event) {

            const rect = canvas.getBoundingClientRect();

            return {

                x: event.clientX - rect.left,

                y: event.clientY - rect.top

            };

        }


        function startScratch(event) {

            if (scratched) return;

            isScratching = true;

            canvas.setPointerCapture(event.pointerId);

            scratch(event);

        }


        function scratch(event) {

            if (!isScratching || scratched) return;

            const position = getPosition(event);

            ctx.globalCompositeOperation = "destination-out";

            ctx.beginPath();

            ctx.arc(
                position.x,
                position.y,
                23,
                0,
                Math.PI * 2
            );

            ctx.fill();

            checkScratchProgress();

        }


        function stopScratch() {

            isScratching = false;

        }


        function checkScratchProgress() {

            const imageData = ctx.getImageData(
                0,
                0,
                canvas.width,
                canvas.height
            );

            const data = imageData.data;

            let transparentPixels = 0;
            let sampledPixels = 0;

            // Check every 16th pixel for performance
            for (let i = 3; i < data.length; i += 64) {

                sampledPixels++;

                if (data[i] < 128) {

                    transparentPixels++;

                }

            }

            const percentage =
                transparentPixels / sampledPixels;

            // Reveal when 45% has been scratched
            if (percentage > 0.45) {

                scratched = true;

                canvas.style.transition = "opacity 0.6s ease";

                canvas.style.opacity = "0";

                setTimeout(() => {

                    canvas.style.display = "none";

                }, 600);

            }

        }


        canvas.addEventListener("pointerdown", startScratch);

        canvas.addEventListener("pointermove", scratch);

        canvas.addEventListener("pointerup", stopScratch);

        canvas.addEventListener("pointercancel", stopScratch);

        canvas.addEventListener("lostpointercapture", stopScratch);


        setupCanvas();

    }


    /* =====================================
       6. FALLING FLOWER PETALS
    ===================================== */

    function initializePetals() {

        const container = document.getElementById("petalContainer");

        if (petalInterval) return;

        const maxPetals = 18;

        function createPetal() {

            if (container.children.length >= maxPetals) return;

            const petal = document.createElement("span");

            petal.classList.add("petal");

            const size = Math.random() * 5 + 7;

            const duration = Math.random() * 6 + 10;

            const startPosition = Math.random() * 100;

            const delay = Math.random() * 2;

            petal.style.left = `${startPosition}%`;

            petal.style.width = `${size}px`;

            petal.style.height = `${size * 1.4}px`;

            petal.style.animationDuration = `${duration}s`;

            petal.style.animationDelay = `${delay}s`;

            container.appendChild(petal);

            // Remove after animation
            setTimeout(() => {

                petal.remove();

            }, (duration + delay) * 1000 + 500);

        }


        // Initial petals
        for (let i = 0; i < 8; i++) {

            createPetal();

        }

        // Slowly create more petals
        petalInterval = setInterval(createPetal, 1200);

    }


    /* =====================================
       7. SHARE INVITATION
    ===================================== */

    const shareButton = document.getElementById("shareInvitation");

    shareButton.addEventListener("click", async () => {

        // const shareData = {

        //     title: "The Nikah of M. Jameer Ahamad & S. Sapna Banu",

        //     text:
        //         "With the blessings of Allah, we joyfully invite you to the Nikah of M. Jameer Ahamad & S. Sapna Banu.\n\n" +
        //         "Date: Sunday, 27 December 2026\n" +
        //         "Time: 11:00 AM – 2:00 PM\n" +
        //         "Venue: Rukmani Mahal",

        //     url: window.location.href

        // };



const shareData = {
    title: "The Nikah & Walima of M. Jameer Ahamad & S. Sapna Banu",

    text:
        "With the blessings of Allah, we joyfully invite you to celebrate the wedding of M. Jameer Ahamad & S. Sapna Banu.\n\n" +

        "NIKAH CEREMONY\n" +
        "Date: Sunday, 27 December 2026\n" +
        "Time: 11:00 AM – 2:00 PM\n" +
        "Venue: Rukmani Mahal, Dharapuram\n\n" +

        "WALIMA\n" +
        "Date: Tuesday, 29 December 2026\n" +
        "Hijri Date: 19 Rajab 1448 AH\n" +
        "Time: 11:00 AM – 2:00 PM\n" +
        "Venue: Thai Mahal, Palli Veethi, Karumbukkadai, Coimbatore – 641008",

    url: window.location.href
};


        try {

            if (navigator.share) {

                await navigator.share(shareData);

            } else if (navigator.clipboard) {

                await navigator.clipboard.writeText(
                    `${shareData.text}\n\n${shareData.url}`
                );

                shareButton.textContent = "LINK COPIED!";

                setTimeout(() => {

                    shareButton.textContent = "SHARE INVITATION";

                }, 2500);

            } else {

                alert("Please copy this invitation URL: " + window.location.href);

            }

        } catch (error) {

            if (error.name !== "AbortError") {

                console.error("Sharing failed:", error);

            }

        }

    });

});
