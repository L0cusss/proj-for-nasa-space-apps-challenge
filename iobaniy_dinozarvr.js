console.log("🔵 JS завантажено");

document.addEventListener("DOMContentLoaded", () => {

    const canvas = document.getElementById("game");
    if (!canvas) { console.error("❌ canvas #game не знайдено"); return; }

    const ctx = canvas.getContext("2d");
    const scoreText = document.getElementById("score");
    const shieldIndicator = document.getElementById("shieldIndicator");

    // === НАЛАШТУВАННЯ ===
    const CANVAS_W   = 900;
    const CANVAS_H   = 360;
    const GROUND_Y   = 310;
    const GROUND_TOP = 300;
    const GRAVITY    = 0.7;
    const JUMP_POWER = -15;

    // === ПЕРЕКЛАД ПОВІДОМЛЕНЬ У ГРІ ===
    const i18n = {
        ua: {
            missionFailed: "МІСІЯ ПРОВАЛЕНА!",
            restart: "R або ПЕРЕЗАПУСК",
            score: "Рахунок:"
        },
        en: {
            missionFailed: "MISSION FAILED!",
            restart: "R or RESTART",
            score: "Score:"
        }
    };

    function getLang() {
        return localStorage.getItem("site_lang") || "ua";
    }

    // === КАРТИНКИ ===
    const imgs = {
        bg:       new Image(),
        ground:   new Image(),
        dino:     new Image(),
        cometSm:  new Image(),
        cometBig: new Image(),
        star:     new Image(),
        shield:   new Image()
    };

    imgs.bg.src       = "assets/background.jpg";
    imgs.ground.src   = "assets/ground.png";
    imgs.dino.src     = "assets/dino.png";
    imgs.cometSm.src  = "assets/comet.png";
    imgs.cometBig.src = "assets/comet_big.png";
    imgs.star.src     = "assets/star.png";
    imgs.shield.src   = "assets/shield.png";

    let loadedCount = 0;
    const totalImgs = Object.keys(imgs).length;
    Object.entries(imgs).forEach(([name, img]) => {
        img.onload = () => {
            console.log(`✅ ${name}: ${img.src}`);
            loadedCount++;
            if (loadedCount === totalImgs) console.log("✅ Всі картинки завантажено");
        };
        img.onerror = () => {
            console.error(`❌ НЕ ЗАВАНТАЖЕНО: ${img.src}`);
            loadedCount++;
            if (loadedCount === totalImgs) console.warn("⚠️ Деякі картинки не знайдено — fallback");
        };
    });

    // === СТАН ===
    let dino, comets, powerups, score, speed, frame;
    let gameOver = false;
    let animationId = null;
    let invincibleUntil = 0;
    let groundScroll = 0;

    function setup() {
        dino = { x: 85, y: GROUND_Y, velocity: 0, jumping: false, w: 56, h: 56 };
        comets = [];
        powerups = [];
        score = 0;
        speed = 6;
        frame = 0;
        gameOver = false;
        invincibleUntil = 0;
        groundScroll = 0;
        if (scoreText) scoreText.textContent = "0";
        if (shieldIndicator) shieldIndicator.classList.remove("active");
    }

    function jump() {
        if (gameOver || !dino) return;
        if (!dino.jumping) {
            dino.velocity = JUMP_POWER;
            dino.jumping = true;
        }
    }

    function restart() {
        if (animationId) cancelAnimationFrame(animationId);
        animationId = null;
        setup();
        update();
    }

    // === ФОН ===
    function drawBackground() {
        if (imgs.bg.complete && imgs.bg.naturalWidth > 0) {
            ctx.drawImage(imgs.bg, 0, 0, CANVAS_W, CANVAS_H);
        } else {
            const g = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
            g.addColorStop(0, "#05091c");
            g.addColorStop(0.5, "#0d1a3a");
            g.addColorStop(1, "#1a2d55");
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

            ctx.fillStyle = "white";
            for (let i = 0; i < 60; i++) {
                ctx.globalAlpha = 0.4 + 0.5 * Math.abs(Math.sin((frame + i * 20) / 40));
                ctx.beginPath();
                ctx.arc((i * 137) % CANVAS_W, (i * 53) % 260, 1.3, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.globalAlpha = 1;

            ctx.fillStyle = "#d5d9e8";
            ctx.beginPath();
            ctx.arc(760, 70, 42, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // === ПІДЛОГА ===
    function drawGround() {
        if (imgs.ground.complete && imgs.ground.naturalWidth > 0) {
            const gw = CANVAS_W;
            const gh = CANVAS_H - GROUND_TOP;
            let offset = groundScroll % gw;

            ctx.drawImage(imgs.ground, -offset, GROUND_TOP, gw, gh);
            ctx.drawImage(imgs.ground, gw - offset, GROUND_TOP, gw, gh);
        } else {
            const surfGrad = ctx.createLinearGradient(0, GROUND_TOP, 0, CANVAS_H);
            surfGrad.addColorStop(0,   "#a5a9b8");
            surfGrad.addColorStop(0.4, "#8a90a3");
            surfGrad.addColorStop(1,   "#5a6075");
            ctx.fillStyle = surfGrad;
            ctx.fillRect(0, GROUND_TOP, CANVAS_W, CANVAS_H - GROUND_TOP);

            ctx.fillStyle = "rgba(200,210,230,0.6)";
            ctx.fillRect(0, GROUND_TOP, CANVAS_W, 1.5);
        }

        if (dino) {
            const jumpFactor = Math.min(1, (GROUND_Y - dino.y) / 100);
            const scale = 1 - jumpFactor * 0.6;
            const alpha = 0.35 * (1 - jumpFactor * 0.7);

            ctx.fillStyle = `rgba(20,25,40,${alpha})`;
            ctx.beginPath();
            ctx.ellipse(dino.x + dino.w / 2, GROUND_TOP + 2,
                        26 * scale, 3.5 * scale, 0, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // === ДИНОЗАВР ===
    function drawDino() {
        if (imgs.dino.complete && imgs.dino.naturalWidth > 0) {
            ctx.drawImage(imgs.dino, dino.x, dino.y - 12, dino.w, dino.h);
        } else {
            ctx.font = "52px Arial";
            ctx.textAlign = "left";
            ctx.fillText("🦖", dino.x, dino.y + 44);
        }

        if (frame < invincibleUntil) {
            ctx.strokeStyle = "rgba(80,200,255,0.85)";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(dino.x + dino.w / 2, dino.y + dino.h / 2 - 10, 38, 0, Math.PI * 2);
            ctx.stroke();

            ctx.strokeStyle = "rgba(80,200,255,0.25)";
            ctx.lineWidth = 7;
            ctx.beginPath();
            ctx.arc(dino.x + dino.w / 2, dino.y + dino.h / 2 - 10, 38, 0, Math.PI * 2);
            ctx.stroke();
        }
    }

    // === СМІТТЯ ===
    function createComet() {
        const isBig = Math.random() < 0.4;
        const size = isBig ? 48 : 32;
        const minY = GROUND_TOP - 1;
        const maxY = GROUND_TOP - 5;

        comets.push({
            type: isBig ? "big" : "small",
            x: 930,
            y: minY + Math.random() * (maxY - minY),
            w: size,
            h: size,
            speedMul: isBig ? 0.85 : 1.25
        });
    }

    function drawComets() {
        comets.forEach(c => {
            const img = c.type === "big" ? imgs.cometBig : imgs.cometSm;
            if (img.complete && img.naturalWidth > 0) {
                ctx.drawImage(img, c.x, c.y, c.w, c.h);
            } else {
                ctx.font = `${Math.floor(c.w * 0.85)}px Arial`;
                ctx.textAlign = "left";
                ctx.fillText("☄️", c.x, c.y + c.h * 0.85);
            }
        });
    }

    // === БОНУСИ ===
    function createPowerup() {
        const type = Math.random() < 0.6 ? "star" : "shield";
        const size = 34;
        const minY = GROUND_TOP - 70;
        const maxY = GROUND_TOP - 50;

        powerups.push({
            type,
            x: 930,
            y: minY + Math.random() * (maxY - minY),
            w: size,
            h: size
        });
    }

    function drawPowerups() {
        powerups.forEach(p => {
            const img = p.type === "star" ? imgs.star : imgs.shield;
            const bob = Math.sin(frame / 12 + p.x / 40) * 5;
            if (img.complete && img.naturalWidth > 0) {
                ctx.drawImage(img, p.x, p.y + bob, p.w, p.h);
            } else {
                ctx.font = `${Math.floor(p.w)}px Arial`;
                ctx.textAlign = "left";
                ctx.fillText(p.type === "star" ? "⭐" : "🛡️", p.x, p.y + bob + p.h * 0.8);
            }
        });
    }

    // === ЗІТКНЕННЯ ===
    function overlap(a, b) {
        return a.x + a.w > b.x && a.x < b.x + b.w &&
               a.y + a.h > b.y && a.y < b.y + b.h;
    }

    function endGame() {
        gameOver = true;
        if (shieldIndicator) shieldIndicator.classList.remove("active");

        const lang = getLang();
        const t = i18n[lang] || i18n.ua;

        ctx.fillStyle = "rgba(0,0,0,0.7)";
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
        ctx.textAlign = "center";
        ctx.fillStyle = "#ff5555";
        ctx.font = "bold 42px Arial";
        ctx.fillText(t.missionFailed, CANVAS_W / 2, 140);
        ctx.fillStyle = "white";
        ctx.font = "22px Arial";
        ctx.fillText(t.restart, CANVAS_W / 2, 185);
        ctx.fillStyle = "#9eb9e9";
        ctx.font = "17px Arial";
        ctx.fillText(`${t.score} ${Math.floor(score / 5)}`, CANVAS_W / 2, 225);
    }

    // === ГОЛОВНИЙ ЦИКЛ ===
    function update() {
        if (gameOver) return;

        frame++;
        groundScroll += speed * 0.8;

        drawBackground();
        drawGround();

        dino.velocity += GRAVITY;
        dino.y += dino.velocity;
        if (dino.y >= GROUND_Y) {
            dino.y = GROUND_Y;
            dino.velocity = 0;
            dino.jumping = false;
        }

        const cometInterval = Math.max(55, 100 - Math.floor(speed * 4));
        if (frame % cometInterval === 0) createComet();
        if (frame % 240 === 0) createPowerup();

        comets.forEach(c => c.x -= speed * c.speedMul);
        comets = comets.filter(c => c.x > -80);

        powerups.forEach(p => p.x -= speed * 0.85);
        powerups = powerups.filter(p => p.x > -60);

        drawComets();
        drawPowerups();
        drawDino();

        const dinoBox = { x: dino.x + 12, y: dino.y + 8, w: 32, h: 40 };
        const shielded = frame < invincibleUntil;

        for (const c of comets) {
            const inset = c.w * 0.2;
            const cometBox = {
                x: c.x + inset, y: c.y + inset,
                w: c.w - inset * 2, h: c.h - inset * 2
            };
            if (overlap(dinoBox, cometBox)) {
                if (!shielded) { endGame(); return; }
                c.x = -999;
            }
        }

        for (const p of powerups) {
            const pBox = { x: p.x + 5, y: p.y + 5, w: p.w - 10, h: p.h - 10 };
            if (overlap(dinoBox, pBox)) {
                if (p.type === "star") {
                    score += 50;
                } else {
                    invincibleUntil = frame + 180;
                }
                p.x = -999;
            }
        }

        if (shieldIndicator) {
            if (shielded) shieldIndicator.classList.add("active");
            else shieldIndicator.classList.remove("active");
        }

        score++;
        if (scoreText) scoreText.textContent = Math.floor(score / 5);
        speed = 6 + Math.min(score / 1000, 9);

        animationId = requestAnimationFrame(update);
    }

    // === КЕРУВАННЯ ===
    document.addEventListener("keydown", e => {
        if (e.code === "Space" || e.code === "ArrowUp") {
            e.preventDefault();
            if (!e.repeat) jump();
        }
        if (e.code === "KeyR") restart();
    });

    canvas.addEventListener("pointerdown", jump);
    window.jump = jump;
    window.restart = restart;

    setup();
    update();
    console.log("✅ Гра запущена");
});