// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Moon phase animation based on scroll
const moon = document.getElementById('moon');
let lastScrollY = window.scrollY;

window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    const rotation = scrollY * 0.5;
    
    if (moon) {
        moon.style.transform = `rotate(${rotation}deg)`;
    }
    
    lastScrollY = scrollY;
});

// Intersection Observer for fade-in animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe all feature cards, roadmap items, and steps
document.addEventListener('DOMContentLoaded', () => {
    const animatedElements = document.querySelectorAll('.feature-card, .roadmap-item, .step');
    
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
});

// Button click handlers with fun alerts
const buttons = document.querySelectorAll('.btn-primary');
buttons.forEach(btn => {
    btn.addEventListener('click', (e) => {
        // Create a ripple effect
        const ripple = document.createElement('span');
        const rect = btn.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;
        
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = x + 'px';
        ripple.style.top = y + 'px';
        ripple.classList.add('ripple');
        
        btn.appendChild(ripple);
        
        setTimeout(() => ripple.remove(), 600);
        
        // Show degen alert
        showDegenAlert();
    });
});

// Demo button handler
const demoButtons = document.querySelectorAll('.btn-secondary');
demoButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        showDemoAlert();
    });
});

// Fun alert messages
function showDegenAlert() {
    const messages = [
        "🌕 Moon mission initiated! Preparing for liftoff... 🚀",
        "💎 Diamond hands activated! HODL mode engaged! 💎",
        "🌙 The moon is calling... Are you ready to answer? 🌙",
        "⚡ Degen powers: MAXIMUM! Let's goooo! ⚡",
        "🚀 To the moon! (Not financial advice) 🚀"
    ];
    
    const randomMessage = messages[Math.floor(Math.random() * messages.length)];
    showCustomAlert(randomMessage);
}

function showDemoAlert() {
    showCustomAlert("🎬 Demo coming soon! For now, just imagine your portfolio mooning... 🌕📈");
}

// Custom alert system
function showCustomAlert(message) {
    // Remove existing alert if any
    const existingAlert = document.querySelector('.custom-alert');
    if (existingAlert) {
        existingAlert.remove();
    }
    
    // Create alert element
    const alert = document.createElement('div');
    alert.className = 'custom-alert';
    alert.innerHTML = `
        <div class="alert-content">
            <p>${message}</p>
            <button class="alert-close">Got it! 🚀</button>
        </div>
    `;
    
    // Add styles
    alert.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%) scale(0.8);
        background: linear-gradient(135deg, rgba(139, 92, 246, 0.95), rgba(236, 72, 153, 0.95));
        padding: 2rem;
        border-radius: 20px;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
        z-index: 10000;
        opacity: 0;
        transition: all 0.3s ease;
        max-width: 500px;
        text-align: center;
    `;
    
    const alertContent = alert.querySelector('.alert-content');
    alertContent.style.cssText = `
        color: white;
    `;
    
    const alertText = alert.querySelector('p');
    alertText.style.cssText = `
        font-size: 1.2rem;
        margin-bottom: 1.5rem;
        line-height: 1.6;
    `;
    
    const closeBtn = alert.querySelector('.alert-close');
    closeBtn.style.cssText = `
        background: white;
        color: #8b5cf6;
        border: none;
        padding: 0.75rem 2rem;
        border-radius: 25px;
        font-weight: bold;
        cursor: pointer;
        font-size: 1rem;
        transition: transform 0.2s;
    `;
    
    closeBtn.addEventListener('mouseenter', () => {
        closeBtn.style.transform = 'scale(1.05)';
    });
    
    closeBtn.addEventListener('mouseleave', () => {
        closeBtn.style.transform = 'scale(1)';
    });
    
    closeBtn.addEventListener('click', () => {
        alert.style.opacity = '0';
        alert.style.transform = 'translate(-50%, -50%) scale(0.8)';
        setTimeout(() => alert.remove(), 300);
    });
    
    // Add backdrop
    const backdrop = document.createElement('div');
    backdrop.className = 'alert-backdrop';
    backdrop.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.7);
        z-index: 9999;
        opacity: 0;
        transition: opacity 0.3s ease;
    `;
    
    backdrop.addEventListener('click', () => {
        alert.style.opacity = '0';
        alert.style.transform = 'translate(-50%, -50%) scale(0.8)';
        backdrop.style.opacity = '0';
        setTimeout(() => {
            alert.remove();
            backdrop.remove();
        }, 300);
    });
    
    document.body.appendChild(backdrop);
    document.body.appendChild(alert);
    
    // Animate in
    setTimeout(() => {
        backdrop.style.opacity = '1';
        alert.style.opacity = '1';
        alert.style.transform = 'translate(-50%, -50%) scale(1)';
    }, 10);
}

// Add ripple effect styles dynamically
const style = document.createElement('style');
style.textContent = `
    .btn {
        position: relative;
        overflow: hidden;
    }
    
    .ripple {
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.5);
        transform: scale(0);
        animation: ripple-animation 0.6s ease-out;
        pointer-events: none;
    }
    
    @keyframes ripple-animation {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Easter egg: Konami code
let konamiCode = [];
const konamiSequence = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

document.addEventListener('keydown', (e) => {
    konamiCode.push(e.key);
    konamiCode = konamiCode.slice(-10);
    
    if (konamiCode.join(',') === konamiSequence.join(',')) {
        activateDegenMode();
    }
});

function activateDegenMode() {
    showCustomAlert("🎮 DEGEN MODE ACTIVATED! 🎮<br>You've unlocked maximum moon energy! 🌕💯");
    
    // Add some fun effects
    document.body.style.animation = 'rainbow 2s linear infinite';
    
    const rainbowStyle = document.createElement('style');
    rainbowStyle.textContent = `
        @keyframes rainbow {
            0% { filter: hue-rotate(0deg); }
            100% { filter: hue-rotate(360deg); }
        }
    `;
    document.head.appendChild(rainbowStyle);
    
    setTimeout(() => {
        document.body.style.animation = '';
    }, 5000);
}

// Parallax effect for moon
window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    const moonContainer = document.querySelector('.moon-container');
    
    if (moonContainer && scrolled < window.innerHeight) {
        moonContainer.style.transform = `translateY(${scrolled * 0.5}px)`;
    }
});

// Add cursor trail effect (optional, can be disabled)
let cursorTrail = [];
const maxTrailLength = 20;

document.addEventListener('mousemove', (e) => {
    if (window.innerWidth > 768) { // Only on desktop
        createTrailDot(e.clientX, e.clientY);
    }
});

function createTrailDot(x, y) {
    const dot = document.createElement('div');
    dot.className = 'cursor-trail';
    dot.style.cssText = `
        position: fixed;
        width: 8px;
        height: 8px;
        background: linear-gradient(135deg, #8b5cf6, #ec4899);
        border-radius: 50%;
        pointer-events: none;
        z-index: 9998;
        left: ${x}px;
        top: ${y}px;
        transform: translate(-50%, -50%);
        opacity: 0.6;
        transition: opacity 0.5s ease;
    `;
    
    document.body.appendChild(dot);
    cursorTrail.push(dot);
    
    if (cursorTrail.length > maxTrailLength) {
        const oldDot = cursorTrail.shift();
        oldDot.style.opacity = '0';
        setTimeout(() => oldDot.remove(), 500);
    }
    
    setTimeout(() => {
        dot.style.opacity = '0';
    }, 100);
}

// Console easter egg
console.log('%c🌕 AstroDegen 🚀', 'font-size: 24px; font-weight: bold; background: linear-gradient(135deg, #8b5cf6, #ec4899); -webkit-background-clip: text; color: transparent;');
console.log('%cTrade with the moon, degen-style!', 'font-size: 14px; color: #8b5cf6;');
console.log('%cTip: Try the Konami code... 🎮', 'font-size: 12px; color: #a0a0b0; font-style: italic;');

// Performance optimization: Throttle scroll events
function throttle(func, delay) {
    let lastCall = 0;
    return function(...args) {
        const now = new Date().getTime();
        if (now - lastCall < delay) {
            return;
        }
        lastCall = now;
        return func(...args);
    };
}
