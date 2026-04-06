/* =========================================
   ATTENDANCE ANALYTICS DASHBOARD — SCRIPTS
   ========================================= */

document.addEventListener('DOMContentLoaded', () => {
    initNavbar();
    initScrollAnimations();
    initCounters();
    initCharts();
    initHeatmap();
    initHamburger();
});

/* ---------- NAVBAR ---------- */
function initNavbar() {
    const navbar = document.getElementById('navbar');
    const handleScroll = () => {
        navbar.classList.toggle('scrolled', window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
}

/* ---------- HAMBURGER MENU ---------- */
function initHamburger() {
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('navLinks');

    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navLinks.classList.toggle('active');
    });

    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navLinks.classList.remove('active');
        });
    });
}

/* ---------- SCROLL ANIMATIONS ---------- */
function initScrollAnimations() {
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry, i) => {
                if (entry.isIntersecting) {
                    setTimeout(() => {
                        entry.target.classList.add('visible');
                    }, i * 80);
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );

    document.querySelectorAll('.animate-on-scroll').forEach(el => observer.observe(el));
}

/* ---------- COUNTER ANIMATION ---------- */
function initCounters() {
    const counters = document.querySelectorAll('[data-target]');
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateCounter(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.5 }
    );
    counters.forEach(c => observer.observe(c));
}

function animateCounter(el) {
    const target = parseInt(el.dataset.target);
    const duration = 2000;
    const start = performance.now();

    function update(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 4); // ease-out quart
        el.textContent = Math.round(target * eased);
        if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
}

/* ---------- CHARTS ---------- */
function initCharts() {
    const chartDefaults = {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
            legend: {
                labels: { color: 'rgba(255,255,255,0.5)', font: { family: "'Inter', sans-serif", size: 11 } }
            }
        },
        scales: {
            x: { ticks: { color: 'rgba(255,255,255,0.3)', font: { size: 10 } }, grid: { color: 'rgba(255,255,255,0.04)' } },
            y: { ticks: { color: 'rgba(255,255,255,0.3)', font: { size: 10 } }, grid: { color: 'rgba(255,255,255,0.04)' } }
        }
    };

    // Line Chart
    const lineCtx = document.getElementById('lineChart');
    if (lineCtx) {
        new Chart(lineCtx, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                datasets: [
                    {
                        label: 'Overall Attendance %',
                        data: [82, 85, 88, 84, 90, 87, 91, 89, 93, 88, 92, 89],
                        borderColor: '#3b82f6',
                        backgroundColor: createGradient(lineCtx, '#3b82f6'),
                        fill: true,
                        tension: 0.4,
                        pointRadius: 4,
                        pointHoverRadius: 7,
                        pointBackgroundColor: '#3b82f6',
                        borderWidth: 2.5,
                    },
                    {
                        label: 'Target %',
                        data: [85, 85, 85, 85, 85, 85, 85, 85, 85, 85, 85, 85],
                        borderColor: 'rgba(239, 68, 68, 0.5)',
                        borderDash: [8, 4],
                        fill: false,
                        pointRadius: 0,
                        borderWidth: 1.5,
                    }
                ]
            },
            options: { ...chartDefaults }
        });
    }

    // Bar Chart
    const barCtx = document.getElementById('barChart');
    if (barCtx) {
        new Chart(barCtx, {
            type: 'bar',
            data: {
                labels: ['CSE', 'ECE', 'ME', 'CE', 'IT', 'EEE'],
                datasets: [{
                    label: 'Attendance %',
                    data: [92, 87, 78, 85, 91, 83],
                    backgroundColor: [
                        'rgba(59, 130, 246, 0.8)',
                        'rgba(6, 182, 212, 0.8)',
                        'rgba(139, 92, 246, 0.8)',
                        'rgba(34, 197, 94, 0.8)',
                        'rgba(249, 115, 22, 0.8)',
                        'rgba(236, 72, 153, 0.8)'
                    ],
                    borderRadius: 8,
                    borderSkipped: false,
                }]
            },
            options: {
                ...chartDefaults,
                plugins: { ...chartDefaults.plugins, legend: { display: false } },
                scales: {
                    ...chartDefaults.scales,
                    y: { ...chartDefaults.scales.y, beginAtZero: false, min: 60, max: 100 }
                }
            }
        });
    }

    // Doughnut Chart
    const doughCtx = document.getElementById('doughnutChart');
    if (doughCtx) {
        new Chart(doughCtx, {
            type: 'doughnut',
            data: {
                labels: ['Present', 'Absent', 'Late', 'Excused'],
                datasets: [{
                    data: [72, 12, 8, 8],
                    backgroundColor: [
                        'rgba(59, 130, 246, 0.85)',
                        'rgba(239, 68, 68, 0.85)',
                        'rgba(249, 115, 22, 0.85)',
                        'rgba(34, 197, 94, 0.85)'
                    ],
                    borderWidth: 0,
                    spacing: 3,
                    borderRadius: 4,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                cutout: '65%',
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: 'rgba(255,255,255,0.5)',
                            font: { family: "'Inter', sans-serif", size: 11 },
                            padding: 16,
                            usePointStyle: true,
                            pointStyleWidth: 8,
                        }
                    }
                }
            }
        });
    }
}

function createGradient(ctx, color) {
    const canvas = ctx.getContext ? ctx : ctx.canvas || ctx;
    const context = canvas.getContext ? canvas.getContext('2d') : null;
    if (!context) return color;
    const gradient = context.createLinearGradient(0, 0, 0, 250);
    gradient.addColorStop(0, color.replace(')', ', 0.3)').replace('rgb', 'rgba'));
    gradient.addColorStop(1, color.replace(')', ', 0.0)').replace('rgb', 'rgba'));
    return gradient;
}

/* ---------- HEATMAP ---------- */
function initHeatmap() {
    const container = document.getElementById('heatmap');
    if (!container) return;

    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
    const weeks = 12;

    for (let w = 0; w < weeks; w++) {
        for (let d = 0; d < 5; d++) {
            const cell = document.createElement('div');
            cell.className = 'heatmap-cell';
            const value = Math.random();
            let color;
            if (value > 0.8) color = 'rgba(59, 130, 246, 0.9)';
            else if (value > 0.6) color = 'rgba(59, 130, 246, 0.6)';
            else if (value > 0.4) color = 'rgba(59, 130, 246, 0.35)';
            else if (value > 0.2) color = 'rgba(59, 130, 246, 0.15)';
            else color = 'rgba(255, 255, 255, 0.04)';
            cell.style.backgroundColor = color;
            cell.title = `${days[d]}, Week ${w + 1}: ${Math.round(value * 100)}%`;
            container.appendChild(cell);
        }
    }
}

/* ---------- TOOLBAR PERIOD SWITCH ---------- */
function switchPeriod(period) {
    document.querySelectorAll('.toolbar-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.period === period);
    });
}
