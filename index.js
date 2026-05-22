
const canvas = document.getElementById('smokeCanvas');
const ctx = canvas.getContext('2d');
const introContainer = document.getElementById('introContainer');
const portfolioContainer = document.getElementById('portfolioContainer');

let width, height;
let particles = [];
let animationFrameId;

// Resize handler
function resizeCanvas() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Particle Class for the glowing light trail
class FlashParticle {
    constructor(x, y) {
        this.x = x;
        // Very tight vertical spread for a focused light beam
        this.y = y + (Math.random() - 0.5) * 8; 
        
        this.size = Math.random() * 8 + 2;
        
        // Trail moves slightly backwards to simulate speed
        this.vx = (Math.random() - 0.5) * 2 - 5;
        this.vy = (Math.random() - 0.5) * 0.5;
        
        this.alpha = 1;
        // Faster fade out for light streaks compared to smoke
        this.decay = Math.random() * 0.03 + 0.01; 
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.size += 0.5;
        this.alpha -= this.decay;
    }

    draw(ctx) {
        if (this.alpha <= 0) return;
        
        ctx.save();
        ctx.globalCompositeOperation = 'screen'; // Creates a bright glowing effect
        ctx.globalAlpha = Math.max(0, this.alpha);
        ctx.beginPath();
        
        const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size);
        gradient.addColorStop(0, `rgba(255, 255, 255, 0.9)`);
        gradient.addColorStop(0.4, `rgba(212, 175, 55, 0.6)`); // Gold glow
        gradient.addColorStop(1, `rgba(212, 175, 55, 0)`);
        
        ctx.fillStyle = gradient;
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

// Animation Variables
let emitterX = -300; // Start off-screen left
let emitterY = height / 2;
let phase = 'traveling';
let flashAlpha = 1;
let flashSize = 400;
let flashHeight = 60;
let introRevealed = false;

function animate() {
    // Clear canvas completely each frame
    ctx.clearRect(0, 0, width, height);

    // 1. Move the flash emitter across the screen to the center
    if (phase === 'traveling') {
        const speed = width / 35; // Fast sprint
        emitterX += speed;
        
        // When it reaches the middle, stop and explode/fade
        if (emitterX >= width / 2) {
            emitterX = width / 2;
            phase = 'flashing';
        }
    }

    if (phase === 'traveling' || phase === 'flashing') {
        // Draw the main cinematic lens flare
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = Math.max(0, flashAlpha);
        
        // Outer wide glowing aura
        ctx.beginPath();
        const glowGrad = ctx.createRadialGradient(emitterX, emitterY, 0, emitterX, emitterY, flashSize * 0.4);
        glowGrad.addColorStop(0, 'rgba(255, 255, 255, 1)');
        glowGrad.addColorStop(0.2, 'rgba(212, 175, 55, 0.8)');
        glowGrad.addColorStop(1, 'rgba(212, 175, 55, 0)');
        ctx.fillStyle = glowGrad;
        ctx.ellipse(emitterX, emitterY, flashSize, flashHeight, 0, 0, Math.PI * 2); // Stretched horizontally
        ctx.fill();
        
        // Inner pure white core
        ctx.beginPath();
        ctx.fillStyle = '#ffffff';
        ctx.ellipse(emitterX, emitterY, flashSize * 0.3, Math.max(0.1, flashHeight * 0.1), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (phase === 'traveling') {
            // Spawn bright trail particles while sprinting
            for (let i = 0; i < 8; i++) {
                particles.push(new FlashParticle(emitterX, emitterY));
            }
        } else if (phase === 'flashing') {
            // Flash expands and quickly fades out
            flashSize += 15;
            flashHeight += 15;
            flashAlpha -= 0.025; // Slowly drops opacity to 0

            if (flashAlpha <= 0) {
                phase = 'done';
            }

            // Reveal text exactly as the light starts fading out
            if (!introRevealed) {
                introRevealed = true;
                introContainer.classList.add('reveal');
            }
        }
    }

    // 2. Update and draw trailing light particles
    particles.forEach(p => {
        p.update();
        p.draw(ctx);
    });

    // 3. Remove fully faded particles
    particles = particles.filter(p => p.alpha > 0);

    // Keep looping as long as we have particles or the flash isn't done
    if (particles.length > 0 || phase !== 'done') {
        animationFrameId = requestAnimationFrame(animate);
    } else {
        // When completely finished, hide canvas
        canvas.style.opacity = 0;
        setTimeout(() => canvas.style.display = 'none', 1000);
    }
}

function runSequence() {
    // Reset states
    emitterX = -300;
    emitterY = height / 2;
    phase = 'traveling';
    flashAlpha = 1;
    flashSize = 400;
    flashHeight = 60;
    introRevealed = false;
    particles = [];
    
    // Start the canvas flash animation
    animate();
    
    // Hide Intro Text slightly later to give time to read
    setTimeout(() => {
        introContainer.classList.add('hidden');
    }, 5500);

    // Smoothly reveal the Portfolio Content
    setTimeout(() => {
        portfolioContainer.classList.add('visible');
    }, 7000);
}

// Initialize on load
window.onload = runSequence;