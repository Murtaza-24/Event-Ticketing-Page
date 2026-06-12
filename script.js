document.addEventListener('DOMContentLoaded', () => {

    // --- Hardcoded Data ---
    // Event Date: Dec 1, 2025
    const EVENT_DATE = new Date("December 1, 2025 09:00:00").getTime();

    const prices = {
        general: 499,
        pro: 899,
        vip: 1499
    };

    const speakers = [
        { day: 'day1', time: '09:00 AM', topic: 'The Future of Frontend Architecture', name: 'Sarah Drasner', title: 'VP Developer Experience' },
        { day: 'day1', time: '11:00 AM', topic: 'Scaling Node.js to Billions of Requests', name: 'Matteo Collina', title: 'Chief Software Architect' },
        { day: 'day1', time: '02:00 PM', topic: 'WebAssembly in Production', name: 'Lin Clark', title: 'Head of Open Source' },
        { day: 'day2', time: '10:00 AM', topic: 'Building Resilient Microservices', name: 'Kelsey Hightower', title: 'Principal Engineer' },
        { day: 'day2', time: '01:00 PM', topic: 'AI-Driven Development Workflows', name: 'Shawn Wang', title: 'Developer Advocate' },
        { day: 'day2', time: '03:30 PM', topic: 'CSS in 2026: Beyond Grid and Flexbox', name: 'Una Kravets', title: 'UI Lead' },
        { day: 'day3', time: '09:30 AM', topic: 'The State of Edge Computing', name: 'Guillermo Rauch', title: 'CEO' },
        { day: 'day3', time: '01:00 PM', topic: 'Security in a Serverless World', name: 'Tanya Janca', title: 'Director of Security' }
    ];

    // --- State ---
    let order = {
        general: 0,
        pro: 0,
        vip: 0
    };

    // --- DOM Elements ---
    // Schedule
    const tabBtns = document.querySelectorAll('.tab-btn');
    const scheduleGrid = document.getElementById('scheduleGrid');
    
    // Tickets & Checkout
    const qtyBtns = document.querySelectorAll('.qty-btn');
    const orderItemsContainer = document.getElementById('orderItems');
    const orderTotalEl = document.getElementById('orderTotal');
    const checkoutBtn = document.getElementById('checkoutBtn');
    
    // Form
    const checkoutForm = document.getElementById('checkoutForm');
    const formError = document.getElementById('formError');
    const cardInput = document.getElementById('cardNumber');
    const expiryInput = document.getElementById('expiry');
    const cvvInput = document.getElementById('cvv');

    // --- Countdown Timer ---
    const updateCountdown = () => {
        const now = new Date().getTime();
        const distance = EVENT_DATE - now;

        if (distance < 0) {
            document.getElementById("countdown").innerHTML = "<div class='accent-text' style='font-size: 2rem; font-weight: 800;'>EVENT HAS STARTED</div>";
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        document.getElementById("days").textContent = String(days).padStart(2, '0');
        document.getElementById("hours").textContent = String(hours).padStart(2, '0');
        document.getElementById("minutes").textContent = String(minutes).padStart(2, '0');
        document.getElementById("seconds").textContent = String(seconds).padStart(2, '0');
    };

    setInterval(updateCountdown, 1000);
    updateCountdown();

    // --- Schedule Filtering ---
    const renderSchedule = (dayFilter) => {
        scheduleGrid.innerHTML = '';
        const filtered = speakers.filter(s => s.day === dayFilter);
        
        filtered.forEach(speaker => {
            const card = document.createElement('div');
            card.className = 'speaker-card';
            card.innerHTML = `
                <span class="sp-time">${speaker.time}</span>
                <h3 class="sp-topic">${speaker.topic}</h3>
                <div class="sp-meta">
                    <p class="sp-name">${speaker.name}</p>
                    <p class="sp-title">${speaker.title}</p>
                </div>
            `;
            scheduleGrid.appendChild(card);
        });
    };

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderSchedule(btn.dataset.day);
        });
    });

    // --- Ticketing Logic ---
    const updateOrderSummary = () => {
        orderItemsContainer.innerHTML = '';
        let total = 0;
        let hasItems = false;

        const tiers = [
            { key: 'general', name: 'General Admission' },
            { key: 'pro', name: 'Pro Pass' },
            { key: 'vip', name: 'VIP All-Access' }
        ];

        tiers.forEach(tier => {
            const qty = order[tier.key];
            if (qty > 0) {
                hasItems = true;
                const cost = qty * prices[tier.key];
                total += cost;
                
                const itemEl = document.createElement('div');
                itemEl.className = 'order-item';
                itemEl.innerHTML = `
                    <span>${qty}x ${tier.name}</span>
                    <span>$${cost}</span>
                `;
                orderItemsContainer.appendChild(itemEl);
            }
        });

        if (!hasItems) {
            orderItemsContainer.innerHTML = '<div class="empty-cart">Select a ticket to begin.</div>';
            checkoutBtn.disabled = true;
        } else {
            checkoutBtn.disabled = false;
        }

        orderTotalEl.textContent = `$${total}`;
    };

    qtyBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tier = btn.dataset.tier;
            const isPlus = btn.classList.contains('plus');
            
            if (isPlus) {
                if(order[tier] < 10) order[tier]++;
            } else {
                if(order[tier] > 0) order[tier]--;
            }

            document.getElementById(`qty-${tier}`).textContent = order[tier];
            updateOrderSummary();
        });
    });

    // --- Form Formatting & Validation ---
    
    // Auto-format card number (spaces every 4 digits)
    cardInput.addEventListener('input', function (e) {
        let val = e.target.value.replace(/\D/g, '');
        if (val.length > 0) {
            val = val.match(/.{1,4}/g).join(' ');
        }
        e.target.value = val;
    });

    // Auto-format expiry (MM/YY)
    expiryInput.addEventListener('input', function (e) {
        let val = e.target.value.replace(/\D/g, '');
        if (val.length >= 2) {
            val = val.substring(0, 2) + '/' + val.substring(2, 4);
        }
        e.target.value = val;
    });

    // Numeric only for CVV
    cvvInput.addEventListener('input', function (e) {
        e.target.value = e.target.value.replace(/\D/g, '');
    });

    checkoutForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Basic Validation
        const name = document.getElementById('fullName').value.trim();
        const email = document.getElementById('email').value.trim();
        const card = cardInput.value.replace(/\D/g, '');
        const exp = expiryInput.value;
        const cvv = cvvInput.value;

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        
        let isValid = true;
        if (!name || !emailRegex.test(email) || card.length < 15 || exp.length < 5 || cvv.length < 3) {
            isValid = false;
        }

        if (isValid) {
            formError.style.display = 'none';
            
            // Build Confirmation Modal data
            document.getElementById('confName').textContent = name.split(' ')[0];
            document.getElementById('confEmail').textContent = email;
            
            let ticketsArr = [];
            if(order.general > 0) ticketsArr.push(`${order.general}x General`);
            if(order.pro > 0) ticketsArr.push(`${order.pro}x Pro`);
            if(order.vip > 0) ticketsArr.push(`${order.vip}x VIP`);
            
            document.getElementById('confTiers').textContent = ticketsArr.join(' • ');

            // Show Modal
            document.getElementById('successModal').classList.add('active');
        } else {
            formError.style.display = 'block';
        }
    });

    // Init
    renderSchedule('day1');
});