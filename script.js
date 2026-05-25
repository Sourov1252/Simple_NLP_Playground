// 1. Password Visibility Toggle (Accurate Logic + Cursor Preservation)
function toggleVisibility(inputId, btn) {
  const input = document.getElementById(inputId);

  // Normal Eye SVG (Visible state)
  const eyeOpenSVG = `<svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>`;

  // Slashed Eye SVG (Hidden state)
  const eyeClosedSVG = `<svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"></path></svg>`;

  // Save cursor position to prevent jumping
  const start = input.selectionStart;
  const end = input.selectionEnd;

  // Toggle based on current state
  if (input.type === "password") {
    input.type = "text";
    btn.innerHTML = eyeOpenSVG;
    btn.setAttribute("title", "Password visible");
    btn.setAttribute("aria-label", "Password visible");
  } else {
    input.type = "password";
    btn.innerHTML = eyeClosedSVG;
    btn.setAttribute("title", "Password hidden");
    btn.setAttribute("aria-label", "Password hidden");
  }

  // Restore cursor position
  try {
    input.setSelectionRange(start, end);
  } catch (e) {}
}

// 2. Page Transitions & Entrance/Exit Animations
document.addEventListener("DOMContentLoaded", () => {
  const container = document.querySelector(".auth-container");

  // Trigger entrance animation on load
  if (container) {
    // Small timeout ensures CSS has time to register the initial state
    setTimeout(() => {
      container.classList.add("page-loaded");
    }, 50);
  }

  // Intercept clicks on links for smooth exit transition
  const pageLinks = document.querySelectorAll(".page-link");
  pageLinks.forEach((link) => {
    link.addEventListener("click", function (e) {
      e.preventDefault();
      const targetUrl = this.getAttribute("href");

      if (container) {
        container.classList.remove("page-loaded");
        container.classList.add("page-exiting");

        // Wait for the exit animation to finish before navigating (400ms matches CSS)
        setTimeout(() => {
          window.location.href = targetUrl;
        }, 400);
      } else {
        window.location.href = targetUrl;
      }
    });
  });
});

// 3. Password Strength Checker
function checkStrength(password) {
  const fill = document.getElementById("strengthFill");
  const label = document.getElementById("strengthLabel");
  if (!fill || !label) return;

  let strength = 0;
  if (password.length > 5) strength += 25;
  if (password.length > 8) strength += 25;
  if (/[A-Z]/.test(password)) strength += 25;
  if (/[0-9!@#$%^&*]/.test(password)) strength += 25;

  fill.style.width = strength + "%";

  if (password.length === 0) {
    fill.style.width = "0%";
    fill.style.backgroundColor = "transparent";
    label.innerText = "Password strength";
  } else if (strength <= 25) {
    fill.style.backgroundColor = "#e74c3c"; // Red
    label.innerText = "Weak";
  } else if (strength <= 50) {
    fill.style.backgroundColor = "#f39c12"; // Orange
    label.innerText = "Fair";
  } else if (strength <= 75) {
    fill.style.backgroundColor = "#f1c40f"; // Yellow
    label.innerText = "Good";
  } else {
    fill.style.backgroundColor = "#2ecc71"; // Green
    label.innerText = "Strong";
  }
}

// 4. Canvas Animation
try {
  document.addEventListener("DOMContentLoaded", () => {
    const canvas = document.getElementById("networkCanvas");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    let particlesArray = [];

    function resizeCanvas() {
      const parent = canvas.parentElement;
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
    }

    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();

    let mouse = { x: null, y: null };

    canvas.parentElement.addEventListener("mousemove", function (event) {
      const rect = canvas.getBoundingClientRect();
      mouse.x = event.x - rect.left;
      mouse.y = event.y - rect.top;
    });

    canvas.parentElement.addEventListener("mouseleave", function () {
      mouse.x = undefined;
      mouse.y = undefined;
    });

    class Particle {
      constructor(x, y, directionX, directionY, size) {
        this.x = x;
        this.y = y;
        this.directionX = directionX;
        this.directionY = directionY;
        this.size = size;
        this.color = "#7aaace";
      }
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
        ctx.fillStyle = this.color;
        ctx.fill();
      }
      update() {
        if (this.x > canvas.width || this.x < 0)
          this.directionX = -this.directionX;
        if (this.y > canvas.height || this.y < 0)
          this.directionY = -this.directionY;
        this.x += this.directionX;
        this.y += this.directionY;
        this.draw();
      }
    }

    function init() {
      particlesArray = [];
      let numberOfParticles = (canvas.height * canvas.width) / 12000;
      for (let i = 0; i < numberOfParticles; i++) {
        let size = Math.random() * 2 + 1;
        let x = Math.random() * (innerWidth - size * 2 - size * 2) + size * 2;
        let y = Math.random() * (innerHeight - size * 2 - size * 2) + size * 2;
        let directionX = Math.random() * 0.8 - 0.4;
        let directionY = Math.random() * 0.8 - 0.4;
        particlesArray.push(new Particle(x, y, directionX, directionY, size));
      }
    }

    function connect() {
      let opacityValue = 1;
      for (let a = 0; a < particlesArray.length; a++) {
        for (let b = a; b < particlesArray.length; b++) {
          let distance =
            (particlesArray[a].x - particlesArray[b].x) *
              (particlesArray[a].x - particlesArray[b].x) +
            (particlesArray[a].y - particlesArray[b].y) *
              (particlesArray[a].y - particlesArray[b].y);

          if (distance < (canvas.width / 7) * (canvas.height / 7)) {
            opacityValue = 1 - distance / 15000;
            ctx.strokeStyle = "rgba(53, 88, 114," + opacityValue * 0.3 + ")";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
            ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
            ctx.stroke();
          }
        }
        if (mouse.x && mouse.y) {
          let mouseDistance =
            (particlesArray[a].x - mouse.x) * (particlesArray[a].x - mouse.x) +
            (particlesArray[a].y - mouse.y) * (particlesArray[a].y - mouse.y);
          if (mouseDistance < 20000) {
            ctx.strokeStyle = "rgba(122, 170, 206, 0.5)";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        }
      }
    }

    function animate() {
      requestAnimationFrame(animate);
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
      }
      connect();
    }

    init();
    animate();
  });
} catch (e) {
  console.error("Canvas animation error: ", e);
}
