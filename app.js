document.addEventListener('DOMContentLoaded', () => {
  // --- APPLICATION STATE ---
  const state = {
    bookings: [
      { id: '#BK1283', customer: 'Omar Ahmed', service: 'Engine Repair', status: 'Completed', date: 'May 31, 2026 - 14:30', price: 350 },
      { id: '#BK1282', customer: 'Mona Ali', service: 'Battery Replacement', status: 'In Progress', date: 'May 31, 2026 - 15:15', price: 250 },
      { id: '#BK1281', customer: 'Youssef Hassan', service: 'Tire Change', status: 'Completed', date: 'May 30, 2026 - 09:40', price: 180 },
      { id: '#BK1280', customer: 'Ahmed Samir', service: 'Oil Change', status: 'Pending', date: 'May 30, 2026 - 18:20', price: 150 }
    ],
    mechanicEarnings: 650,
    totalBookingsCount: 1250,
    totalRevenue: 92340,
    activeBooking: null,
    trackingInterval: null,
    currentUser: JSON.parse(localStorage.getItem('autofix_current_user')) || null
  };

  // --- LOCAL STORAGE ACCOUNTS SEED ---
  let registeredUsers = JSON.parse(localStorage.getItem('autofix_registered_users'));
  if (!registeredUsers) {
    // Pre-seed a default user for testing convenience
    registeredUsers = [
      { email: 'user@autofix.com', phone: '01012345678', carBrand: 'Toyota Corolla', carPlate: '584-أ ب ج' }
    ];
    localStorage.setItem('autofix_registered_users', JSON.stringify(registeredUsers));
  }

  // --- DOM SELECTORS ---
  // Header Navigation
  const navButtons = document.querySelectorAll('.main-nav .nav-btn');
  const screens = document.querySelectorAll('.screen-container');
  const headerLogo = document.getElementById('header-logo');
  const headerActions = document.querySelector('.header-actions');

  // MVP Simulator Portals
  const portalTabs = document.querySelectorAll('.portal-tab');
  const portalViews = document.querySelectorAll('.portal-view');

  // Business Plan Sub-Tabs
  const bpSidebarItems = document.querySelectorAll('.sidebar-item');
  const bpViews = document.querySelectorAll('.content-view');

  // Financial Sub-Tabs
  const finTabBtns = document.querySelectorAll('.fin-tab-btn');
  const finTabViews = document.querySelectorAll('.fin-tab-view');

  // Customer UI Elements
  const serviceButtons = document.querySelectorAll('.service-select-btn');
  const bookingStatusBox = document.getElementById('booking-status-box');
  const activeServiceTitle = document.getElementById('customer-active-service-title');
  const activeServiceStatus = document.getElementById('customer-active-service-status');
  const activeServiceDesc = document.getElementById('customer-active-service-desc');
  const mapMechanicMarker = document.getElementById('map-mechanic-marker');
  const mapTrackingOverlay = document.getElementById('map-tracking-overlay');
  const trackingTimerVal = document.getElementById('tracking-timer-val');
  const trackingRouteLine = document.getElementById('sim-active-route');
  const emergencyCallBtn = document.getElementById('btn-emergency-call-trigger');

  // Mechanic UI Elements
  const jobAlertWrapper = document.getElementById('job-alert-wrapper');
  const jobAlertPrice = document.getElementById('job-alert-price');
  const jobAlertServiceType = document.getElementById('job-alert-service-type');
  const jobCountdownTimer = document.getElementById('job-countdown-timer');
  const jobAcceptBtn = document.getElementById('job-accept-btn');
  const jobRejectBtn = document.getElementById('job-reject-btn');
  const mechanicEarningsDisplay = document.getElementById('mechanic-earnings-display');
  const mechanicJobsContainer = document.getElementById('mechanic-jobs-container');

  // Admin UI Elements
  const adminTotalBookings = document.getElementById('admin-total-bookings');
  const adminTotalRevenue = document.getElementById('admin-total-revenue');
  const adminBookingsTbody = document.getElementById('admin-bookings-tbody');

  // Header CTAs
  const heroBookBtn = document.getElementById('hero-book-btn');
  const heroWorksBtn = document.getElementById('hero-works-btn');

  // Auth Modals & Elements
  const loginModal = document.getElementById('login-modal');
  const signupModal = document.getElementById('signup-modal');
  const loginCloseBtn = document.getElementById('login-close-btn');
  const signupCloseBtn = document.getElementById('signup-close-btn');
  const loginForm = document.getElementById('login-form');
  const signupForm = document.getElementById('signup-form');

  const loginEmail = document.getElementById('login-email');
  const loginPhone = document.getElementById('login-phone');
  const signupEmail = document.getElementById('signup-email');
  const signupPhone = document.getElementById('signup-phone');
  const signupCarBrand = document.getElementById('signup-car-brand');
  const signupCarPlate = document.getElementById('signup-car-plate');

  // --- AUTH MODAL CONTROLLERS & DELEGATION ---
  function updateAuthHeaderUI() {
    if (state.currentUser) {
      headerActions.innerHTML = `
        <div class="user-profile-header">
          <span>👤 ${state.currentUser.email}</span>
          <button class="btn btn-secondary btn-sm" id="btn-header-logout">Log Out</button>
        </div>
      `;
    } else {
      headerActions.innerHTML = `
        <button class="btn btn-secondary" id="btn-header-login">Log In</button>
        <button class="btn btn-primary" id="btn-header-signup">Sign Up</button>
      `;
    }
  }

  // Event delegation on header actions
  headerActions.addEventListener('click', (e) => {
    if (e.target.id === 'btn-header-login') {
      loginModal.classList.add('active');
    } else if (e.target.id === 'btn-header-signup') {
      signupModal.classList.add('active');
    } else if (e.target.id === 'btn-header-logout') {
      logoutUser();
    }
  });

  // Modal close buttons
  loginCloseBtn.addEventListener('click', () => loginModal.classList.remove('active'));
  signupCloseBtn.addEventListener('click', () => signupModal.classList.remove('active'));

  // Close modals clicking outside
  window.addEventListener('click', (e) => {
    if (e.target === loginModal) loginModal.classList.remove('active');
    if (e.target === signupModal) signupModal.classList.remove('active');
  });

  // Form submission: SIGN UP
  signupForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = signupEmail.value.trim();
    const phone = signupPhone.value.trim();
    const carBrand = signupCarBrand.value.trim();
    const carPlate = signupCarPlate.value.trim();

    // Validate 11-digit phone number
    const phoneRegex = /^\d{11}$/;
    if (!phoneRegex.test(phone)) {
      alert("⚠️ Mobile phone number must consist of exactly 11 digits.");
      return;
    }

    // Check if account already exists
    const userExists = registeredUsers.some(u => u.phone === phone || u.email.toLowerCase() === email.toLowerCase());
    if (userExists) {
      alert("⚠️ A user with this phone number or email is already registered.");
      return;
    }

    // Save user profile
    const newUser = { email, phone, carBrand, carPlate };
    registeredUsers.push(newUser);
    localStorage.setItem('autofix_registered_users', JSON.stringify(registeredUsers));

    // Log user in
    logInUser(newUser);
    signupModal.classList.remove('active');
    signupForm.reset();
    alert("🎉 Account created successfully! You are now logged in.");
  });

  // Form submission: LOGIN
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = loginEmail.value.trim().toLowerCase();
    const phone = loginPhone.value.trim();

    // Validate 11-digit phone number
    const phoneRegex = /^\d{11}$/;
    if (!phoneRegex.test(phone)) {
      alert("⚠️ Mobile phone number must consist of exactly 11 digits.");
      return;
    }

    // Authenticate
    const user = registeredUsers.find(u => u.email.toLowerCase() === email && u.phone === phone);
    if (user) {
      logInUser(user);
      loginModal.classList.remove('active');
      loginForm.reset();
      alert("🔓 Welcome back to AutoFix!");
    } else {
      alert("❌ Invalid email or phone number. Pre-seeded account is:\nEmail: user@autofix.com\nPhone: 01012345678");
    }
  });

  function logInUser(user) {
    state.currentUser = user;
    localStorage.setItem('autofix_current_user', JSON.stringify(user));
    updateAuthHeaderUI();
  }

  function logoutUser() {
    state.currentUser = null;
    localStorage.removeItem('autofix_current_user');
    updateAuthHeaderUI();
    alert("🔒 Logged out successfully.");
  }

  // --- SCREEN SWITCHING LOGIC ---
  function switchScreen(screenId) {
    screens.forEach(screen => {
      screen.classList.remove('active');
      if (screen.id === `screen-${screenId}`) {
        screen.classList.add('active');
      }
    });

    navButtons.forEach(btn => {
      btn.classList.remove('active');
      if (btn.getAttribute('data-screen') === screenId) {
        btn.classList.add('active');
      }
    });
  }

  navButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const screenId = btn.getAttribute('data-screen');
      switchScreen(screenId);
    });
  });

  headerLogo.addEventListener('click', (e) => {
    e.preventDefault();
    switchScreen('landing');
  });

  if (heroBookBtn) {
    heroBookBtn.addEventListener('click', () => {
      switchScreen('simulator');
      switchPortal('customer');
    });
  }

  if (heroWorksBtn) {
    heroWorksBtn.addEventListener('click', () => {
      const worksSection = document.getElementById('how-it-works');
      if (worksSection) {
        worksSection.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }

  // --- PORTAL SWITCHING LOGIC ---
  function switchPortal(portalId) {
    portalViews.forEach(view => {
      view.classList.remove('active');
      if (view.id === `portal-${portalId}`) {
        view.classList.add('active');
      }
    });

    portalTabs.forEach(tab => {
      tab.classList.remove('active');
      if (tab.getAttribute('data-portal') === portalId) {
        tab.classList.add('active');
      }
    });
  }

  portalTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const portalId = tab.getAttribute('data-portal');
      switchPortal(portalId);
    });
  });

  // --- BUSINESS PLAN SUB-TAB SWITCHING ---
  bpSidebarItems.forEach(item => {
    const btn = item.querySelector('button');
    btn.addEventListener('click', () => {
      const tabId = btn.getAttribute('data-tab');
      
      bpSidebarItems.forEach(i => i.classList.remove('active'));
      item.classList.add('active');

      bpViews.forEach(view => {
        view.classList.remove('active');
        if (view.id === tabId) {
          view.classList.add('active');
        }
      });
    });
  });

  // --- FINANCIAL TAB SWITCHING ---
  finTabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const finTabId = btn.getAttribute('data-fin-tab');

      finTabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      finTabViews.forEach(view => {
        view.classList.remove('active');
        if (view.id === finTabId) {
          view.classList.add('active');
        }
      });
    });
  });

  // --- SIMULATION LOGIC ---

  // Update Admin Dashboard Stats
  function updateAdminStats() {
    adminTotalBookings.textContent = state.totalBookingsCount.toLocaleString();
    adminTotalRevenue.textContent = state.totalRevenue.toLocaleString();
    
    // Rerender table
    adminBookingsTbody.innerHTML = '';
    state.bookings.forEach(b => {
      const statusClass = b.status.toLowerCase().replace(' ', '-');
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td style="font-family: monospace; font-weight: bold;">${b.id}</td>
        <td>${b.customer}</td>
        <td>${b.service}</td>
        <td><span class="badge-status ${statusClass}">${b.status}</span></td>
        <td>${b.date}</td>
      `;
      adminBookingsTbody.appendChild(tr);
    });
  }

  // Generate a new random booking from Customer Portal
  serviceButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      if (state.activeBooking) {
        alert("You already have an active request processing! Please complete or cancel it first.");
        return;
      }

      // Customer name tailored if logged in
      let customerLabel = 'Sherif Aly (You)';
      if (state.currentUser) {
        // Extract display name or email, append car details
        const emailPrefix = state.currentUser.email.split('@')[0];
        customerLabel = `${emailPrefix} (${state.currentUser.carBrand} - ${state.currentUser.carPlate})`;
      } else {
        // Prompt warning but let them book anyway as a guest
        const proceed = confirm("💡 You are booking as a Guest. Sign Up or Log In first to connect your registered car profile. Proceed as Guest?");
        if (!proceed) {
          signupModal.classList.add('active');
          return;
        }
      }

      const service = btn.getAttribute('data-service');
      const priceText = btn.getAttribute('data-price');
      const price = parseInt(priceText.replace('EGP ', ''));
      const bookingId = '#BK' + Math.floor(1000 + Math.random() * 9000);

      // Create new booking state
      state.activeBooking = {
        id: bookingId,
        customer: customerLabel,
        service: service,
        price: price,
        status: 'Pending',
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + ' - ' + new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
      };

      // Add to bookings list
      state.bookings.unshift(state.activeBooking);

      // Update UI in Customer App
      bookingStatusBox.style.display = 'block';
      activeServiceTitle.textContent = `${service} Request`;
      activeServiceStatus.textContent = 'Searching...';
      activeServiceStatus.className = 'badge-status pending';
      activeServiceDesc.textContent = 'Finding a nearby mechanic matching your issue...';

      // Update Admin Portal Table
      updateAdminStats();

      // Setup Mechanic Job Alert Popup
      jobAlertPrice.textContent = `EGP ${price}`;
      jobAlertServiceType.textContent = service;
      jobAlertWrapper.style.display = 'flex';

      // Start Countdown for Mechanic Alert
      let timeLeft = 15;
      jobCountdownTimer.textContent = `${timeLeft}s`;
      
      const alertInterval = setInterval(() => {
        timeLeft--;
        jobCountdownTimer.textContent = `${timeLeft}s`;
        if (timeLeft <= 0) {
          clearInterval(alertInterval);
          rejectActiveJob();
        }
      }, 1000);

      state.activeBooking.alertInterval = alertInterval;

      // Show notification to user that they need to switch portals
      const toast = document.createElement('div');
      toast.style.position = 'fixed';
      toast.style.bottom = '2rem';
      toast.style.right = '2rem';
      toast.style.background = 'var(--primary)';
      toast.style.color = 'white';
      toast.style.padding = '1rem 1.5rem';
      toast.style.borderRadius = 'var(--border-radius-sm)';
      toast.style.boxShadow = '0 10px 30px rgba(0,0,0,0.5)';
      toast.style.zIndex = '10000';
      toast.style.fontSize = '0.9rem';
      toast.style.fontWeight = '600';
      toast.textContent = `🚨 New job offer triggered! Click 'Mechanic App' portal to review and accept.`;
      document.body.appendChild(toast);

      setTimeout(() => toast.remove(), 6000);
    });
  });

  // Reject Job Handler
  function rejectActiveJob() {
    if (!state.activeBooking) return;
    clearInterval(state.activeBooking.alertInterval);
    
    state.activeBooking.status = 'Cancelled';
    state.activeBooking = null;
    
    jobAlertWrapper.style.display = 'none';
    bookingStatusBox.style.display = 'none';
    
    updateAdminStats();
  }

  jobRejectBtn.addEventListener('click', rejectActiveJob);

  // Accept Job Handler
  jobAcceptBtn.addEventListener('click', () => {
    if (!state.activeBooking) return;
    clearInterval(state.activeBooking.alertInterval);

    const booking = state.activeBooking;
    booking.status = 'In Progress';
    
    jobAlertWrapper.style.display = 'none';
    switchPortal('customer'); // Navigate back to customer to watch tracking

    // Update Customer App view status
    activeServiceStatus.textContent = 'En Route';
    activeServiceStatus.className = 'badge-status in-progress';
    activeServiceDesc.textContent = 'Mechanic accepted your request. Tracking GPS coordinates...';

    // Show Map elements
    mapMechanicMarker.style.display = 'flex';
    mapTrackingOverlay.style.display = 'flex';
    trackingRouteLine.style.style = 'display: block;';
    trackingRouteLine.style.display = 'block';

    // Animate map tracking coordinates
    let percent = 0;
    const duration = 150; // ticks
    let currentX = 10;
    let currentY = 70;

    mapMechanicMarker.style.left = `${currentX}%`;
    mapMechanicMarker.style.top = `${currentY}%`;

    state.trackingInterval = setInterval(() => {
      percent += (100 / duration);
      if (percent >= 100) {
        clearInterval(state.trackingInterval);
        mechanicArrived();
        return;
      }

      // Path interpolation logic
      if (percent < 50) {
        // Phase 1: horizontal (10% to 50% left)
        const phasePct = percent / 50;
        currentX = 10 + (50 - 10) * phasePct;
        currentY = 70;
      } else if (percent < 80) {
        // Phase 2: vertical (70% to 40% top)
        const phasePct = (percent - 50) / 30;
        currentX = 50;
        currentY = 70 - (70 - 40) * phasePct;
      } else {
        // Phase 3: horizontal (50% to 70% left)
        const phasePct = (percent - 80) / 20;
        currentX = 50 + (70 - 50) * phasePct;
        currentY = 40;
      }

      mapMechanicMarker.style.left = `${currentX}%`;
      mapMechanicMarker.style.top = `${currentY}%`;

      // Update remaining arrival time text
      const remainingTime = Math.ceil((12 * (100 - percent)) / 100);
      trackingTimerVal.textContent = remainingTime > 0 ? `${remainingTime} min` : 'Arrived!';
    }, 80);

    updateAdminStats();
  });

  // Mechanic arrival & job completion
  function mechanicArrived() {
    if (!state.activeBooking) return;
    
    activeServiceStatus.textContent = 'Working';
    activeServiceStatus.className = 'badge-status in-progress';
    activeServiceDesc.textContent = 'Mechanic Ahmed Hassan has arrived on site and started diagnosis...';
    trackingTimerVal.textContent = 'Arriving...';

    // Set job completion timeout (5 seconds of simulated work)
    setTimeout(() => {
      completeActiveJob();
    }, 5000);
  }

  function completeActiveJob() {
    if (!state.activeBooking) return;

    const booking = state.activeBooking;
    booking.status = 'Completed';

    // Add earnings in Mechanic state
    state.mechanicEarnings += booking.price;
    state.totalBookingsCount += 1;
    state.totalRevenue += booking.price;

    // Update Mechanic App UI
    mechanicEarningsDisplay.textContent = `EGP ${state.mechanicEarnings}`;
    
    // Add row to finished jobs
    const newJobRow = document.createElement('div');
    newJobRow.className = 'job-row';
    newJobRow.innerHTML = `
      <div class="job-row-details">
        <h4>${booking.service}</h4>
        <p>Giza, Mohandessin - Completed</p>
      </div>
      <div class="job-row-price">
        <h4>EGP ${booking.price}</h4>
        <p style="font-size: 0.7rem; color: var(--accent-green);">Received</p>
      </div>
    `;
    mechanicJobsContainer.prepend(newJobRow);

    // Reset customer app status UI
    bookingStatusBox.style.display = 'none';
    mapMechanicMarker.style.display = 'none';
    mapTrackingOverlay.style.display = 'none';
    trackingRouteLine.style.display = 'none';

    // Show completion alert
    alert(`🎉 Repair complete! Mechanic has finished work. Service fee of EGP ${booking.price} has been paid.`);

    state.activeBooking = null;
    updateAdminStats();
  }

  // Emergency trigger warning
  emergencyCallBtn.addEventListener('click', () => {
    let emergencyContact = '(+20 102 345 6789)';
    if (state.currentUser) {
      emergencyContact = `registered number (${state.currentUser.phone})`;
    }
    alert(`🚨 Dispatching Emergency Roadside Assistance! Our dispatcher will call your ${emergencyContact} immediately.`);
  });

  // --- INITIALIZE UI STATE ---
  updateAuthHeaderUI();
  updateAdminStats();
});
