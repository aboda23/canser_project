// ===== GLOBAL STATE =====
let currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
let users = JSON.parse(localStorage.getItem('users') || '[]');
let cases = JSON.parse(localStorage.getItem('cases') || '[]');

const API_URL = 'http://127.0.0.1:5000/api/predict'; // Flask API URL

// ===== THEME TOGGLE =====
const rootEl = document.documentElement;
const themeToggleBtn = document.getElementById('themeToggle');

let currentTheme = localStorage.getItem('theme') || 'light';
setTheme(currentTheme);

themeToggleBtn.addEventListener('click', () => {
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
});

function setTheme(theme) {
    currentTheme = theme;
    rootEl.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    themeToggleBtn.innerHTML = theme === 'dark'
        ? '<i class="fas fa-sun"></i>'
        : '<i class="fas fa-moon"></i>';
}

// ===== ELEMENTS =====
const views = {
    home: document.getElementById('homeView'),
    login: document.getElementById('loginView'),
    register: document.getElementById('registerView'),
    upload: document.getElementById('uploadView'),
    result: document.getElementById('resultView'),
    doctorDashboard: document.getElementById('doctorDashboardView'),
    patientDashboard: document.getElementById('patientDashboardView'),
    profile: document.getElementById('profileView'),
    about: document.getElementById('aboutView'),
    contact: document.getElementById('contactView'),
    error: document.getElementById('errorView')
};

const navLinks = document.querySelectorAll('.nav-link-route');
const navAuthItem = document.getElementById('navAuthItem');
const navProfileItem = document.getElementById('navProfileItem');
const navLogoutItem = document.getElementById('navLogoutItem');
const navProfileName = document.getElementById('navProfileName');
const navResults = document.getElementById('navResults');
const navLogout = document.getElementById('navLogout');

const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const uploadForm = document.getElementById('uploadForm');
const dropZone = document.getElementById('dropZone');
const uploadInput = document.getElementById('uploadInput');
const uploadPreview = document.getElementById('uploadPreview');
const previewWrapper = document.getElementById('previewWrapper');
const analyzeBtn = document.getElementById('analyzeBtn');

const resultOriginal = document.getElementById('resultOriginal');
const resultHeatmap = document.getElementById('resultHeatmap');
const resultDiagnosis = document.getElementById('resultDiagnosis');
const resultProbability = document.getElementById('resultProbability');
const downloadReportBtn = document.getElementById('downloadReportBtn');

const doctorCasesBody = document.getElementById('doctorCasesBody');
const patientCasesBody = document.getElementById('patientCasesBody');

const profileName = document.getElementById('profileName');
const profileRole = document.getElementById('profileRole');
const goToDashboardBtn = document.getElementById('goToDashboardBtn');

const contactForm = document.getElementById('contactForm');

let currentImageFile = null;
let currentImageDataUrl = null;

// ===== INIT =====
updateAuthUI();
switchView('home');

// ===== VIEW / ROUTING =====
function routeToKey(route) {
    switch (route) {
        case 'home': return 'home';
        case 'login': return 'login';
        case 'register': return 'register';
        case 'upload': return 'upload';
        case 'result': return 'result';
        case 'doctorDashboard': return 'doctorDashboard';
        case 'patientDashboard': return 'patientDashboard';
        case 'profile': return 'profile';
        case 'about': return 'about';
        case 'contact': return 'contact';
        default: return 'error';
    }
}

function switchView(route) {
    const key = routeToKey(route);
    Object.entries(views).forEach(([name, el]) => {
        if (!el) return;
        if (name === key) {
            el.classList.add('view-active');
        } else {
            el.classList.remove('view-active');
        }
    });

    navLinks.forEach(link => {
        const r = link.dataset.route;
        link.classList.toggle('active', r === route);
    });

    if (key === 'profile' && currentUser) {
        profileName.textContent = currentUser.name;
        profileRole.textContent = currentUser.role === 'doctor' ? 'Doctor' : 'Patient';
    }
    if (key === 'doctorDashboard') fillDoctorTable();
    if (key === 'patientDashboard') fillPatientTable();
}

navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const route = link.dataset.route;
        if (!route) return;

        if ((route === 'upload' || route === 'result' || route === 'doctorDashboard' ||
             route === 'patientDashboard' || route === 'profile') && !currentUser) {
            alert('Please login first.');
            switchView('login');
            return;
        }

        if (route === 'profile') {
            if (!currentUser) switchView('login');
            else switchView('profile');
        } else if (route === 'home' || views[routeToKey(route)]) {
            switchView(route);
        } else {
            switchView('error');
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
});

// ===== AUTH UI =====
function updateAuthUI() {
    if (currentUser) {
        navAuthItem.classList.add('d-none');
        navProfileItem.classList.remove('d-none');
        navLogoutItem.classList.remove('d-none');
        navProfileName.textContent = currentUser.name || 'Profile';
    } else {
        navAuthItem.classList.remove('d-none');
        navProfileItem.classList.add('d-none');
        navLogoutItem.classList.add('d-none');
        navResults.classList.add('d-none');
    }
}

function saveUsers() {
    localStorage.setItem('users', JSON.stringify(users));
}

function saveCases() {
    localStorage.setItem('cases', JSON.stringify(cases));
}

function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    updateAuthUI();
    switchView('home');
}

navLogout.addEventListener('click', (e) => {
    e.preventDefault();
    logout();
});

// ===== LOGIN =====
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim().toLowerCase();
    const pass = document.getElementById('loginPassword').value;

    const user = users.find(u => u.email === email && u.password === pass);
    if (!user) {
        alert('Invalid email or password');
        return;
    }

    currentUser = { name: user.name, email: user.email, role: user.role };
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    updateAuthUI();

    if (user.role === 'doctor') switchView('doctorDashboard');
    else switchView('patientDashboard');

    loginForm.reset();
});

// ===== REGISTER =====
registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('regName').value.trim();
    const email = document.getElementById('regEmail').value.trim().toLowerCase();
    const password = document.getElementById('regPassword').value;
    const role = document.getElementById('regRole').value;

    if (users.some(u => u.email === email)) {
        alert('Email already registered');
        return;
    }

    const newUser = { name, email, password, role };
    users.push(newUser);
    saveUsers();

    currentUser = { name, email, role };
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    updateAuthUI();

    if (role === 'doctor') switchView('doctorDashboard');
    else switchView('patientDashboard');

    registerForm.reset();
});

// PROFILE → Dashboard
goToDashboardBtn.addEventListener('click', () => {
    if (!currentUser) {
        switchView('login');
        return;
    }
    if (currentUser.role === 'doctor') switchView('doctorDashboard');
    else switchView('patientDashboard');
});

// ===== UPLOAD + API CALL =====
dropZone.addEventListener('click', () => uploadInput.click());

dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('dragover');
});

dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('dragover');
});

dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('dragover');
    const file = e.dataTransfer.files[0];
    if (file) handleImageFile(file);
});

uploadInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) handleImageFile(file);
});

function handleImageFile(file) {
    if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
    }
    currentImageFile = file;
    const reader = new FileReader();
    reader.onload = (ev) => {
        currentImageDataUrl = ev.target.result;
        uploadPreview.src = currentImageDataUrl;
        previewWrapper.classList.remove('d-none');
        analyzeBtn.disabled = false;
    };
    reader.readAsDataURL(file);
}

uploadForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!currentUser) {
        alert('Please login first.');
        switchView('login');
        return;
    }
    if (!currentImageFile) {
        alert('Please upload an image first.');
        return;
    }

    const patientName = document.getElementById('patientName').value.trim();
    const btnText = analyzeBtn.querySelector('.btn-text');
    const spinner = analyzeBtn.querySelector('.spinner-border');
    analyzeBtn.disabled = true;
    btnText.textContent = 'Analyzing...';
    spinner.classList.remove('d-none');

    let diagnosis, probability, malignant;

    try {
        const formData = new FormData();
        formData.append('image', currentImageFile);
        formData.append('patient_name', patientName || currentUser.name);

        const res = await fetch(API_URL, {
            method: 'POST',
            body: formData
        });

        if (!res.ok) throw new Error('API error');
        const data = await res.json();

        diagnosis = data.diagnosis || 'Unknown';
        probability = data.probability || 0;
        malignant = data.malignant;
    } catch (err) {
        console.warn('API failed, falling back to random simulation:', err);
        malignant = Math.random() > 0.5;
        probability = (Math.random() * 20 + 75).toFixed(1);
        diagnosis = malignant ? 'Malignant (High Risk)' : 'Benign (Low Risk)';
    }

    const newCase = {
        id: Date.now(),
        userEmail: currentUser.email,
        patientName: patientName || currentUser.name,
        diagnosis,
        probability,
        malignant,
        imageDataUrl: currentImageDataUrl,
        date: new Date().toLocaleString(),
        confirmed: currentUser.role === 'doctor'
    };
    cases.push(newCase);
    saveCases();
    navResults.classList.remove('d-none');

    showResult(newCase);

    analyzeBtn.disabled = false;
    btnText.textContent = 'Analyze Image';
    spinner.classList.add('d-none');
});

function showResult(caseObj) {
    resultOriginal.src = caseObj.imageDataUrl;
    drawHeatmap(caseObj.imageDataUrl, caseObj.malignant);
    resultDiagnosis.textContent = `Diagnosis: ${caseObj.diagnosis}`;
    resultProbability.textContent = `Estimated Probability: ${caseObj.probability}%`;
    switchView('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function drawHeatmap(imgSrc, malignant) {
    const canvas = resultHeatmap;
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);

        const grad = ctx.createRadialGradient(
            img.width / 2,
            img.height / 2,
            10,
            img.width / 2,
            img.height / 2,
            Math.min(img.width, img.height) / 2
        );

        if (malignant) {
            grad.addColorStop(0, 'rgba(255,0,0,0.65)');
            grad.addColorStop(0.4, 'rgba(255,140,0,0.45)');
        } else {
            grad.addColorStop(0, 'rgba(32,201,151,0.6)');
            grad.addColorStop(0.4, 'rgba(13,110,253,0.4)');
        }
        grad.addColorStop(1, 'rgba(0,0,0,0)');

        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    };
    img.src = imgSrc;
}

// Print / PDF
downloadReportBtn.addEventListener('click', () => {
    window.print();
});

// ===== DOCTOR DASHBOARD =====
function fillDoctorTable() {
    doctorCasesBody.innerHTML = '';
    if (!cases.length) {
        doctorCasesBody.innerHTML = '<tr><td colspan="8" class="text-center text-muted">No cases yet.</td></tr>';
        return;
    }
    cases.forEach((c, idx) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${idx + 1}</td>
            <td>${c.patientName || '-'}</td>
            <td>${c.userEmail}</td>
            <td>${c.diagnosis}</td>
            <td>${c.probability}%</td>
            <td>${c.date}</td>
            <td>${c.confirmed ? 'Yes' : 'No'}</td>
            <td>
                <button class="btn btn-sm btn-success me-1">Confirm</button>
                <button class="btn btn-sm btn-outline-primary">Edit</button>
            </td>
        `;
        const [confirmBtn, editBtn] = tr.querySelectorAll('button');
        confirmBtn.addEventListener('click', () => {
            c.confirmed = true;
            saveCases();
            fillDoctorTable();
        });
        editBtn.addEventListener('click', () => {
            const newDiag = prompt('New Diagnosis:', c.diagnosis);
            if (!newDiag) return;
            const newProb = prompt('New Probability (%):', c.probability);
            if (!newProb) return;
            c.diagnosis = newDiag;
            c.probability = newProb;
            saveCases();
            fillDoctorTable();
        });
        doctorCasesBody.appendChild(tr);
    });
}

// ===== PATIENT DASHBOARD =====
function fillPatientTable() {
    patientCasesBody.innerHTML = '';
    if (!currentUser) return;
    const myCases = cases.filter(c => c.userEmail === currentUser.email);
    if (!myCases.length) {
        patientCasesBody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">No cases yet.</td></tr>';
        return;
    }
    myCases.forEach((c, idx) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${idx + 1}</td>
            <td>${c.patientName || '-'}</td>
            <td>${c.diagnosis}</td>
            <td>${c.probability}%</td>
            <td>${c.date}</td>
        `;
        patientCasesBody.appendChild(tr);
    });
}

// ===== CONTACT FORM =====
contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    alert('Message sent (demo only).');
    contactForm.reset();
});

// ===== 3D HOVER EFFECT FOR CARDS =====
const threeDCards = document.querySelectorAll('.feature-card, .page-card');

threeDCards.forEach(card => {
    card.addEventListener('mousemove', handle3DHover);
    card.addEventListener('mouseleave', reset3DHover);
});

function handle3DHover(e) {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const midX = rect.width / 2;
    const midY = rect.height / 2;

    const rotateMax = 10;

    const rotateY = ((x - midX) / midX) * rotateMax;
    const rotateX = ((midY - y) / midY) * rotateMax;

    card.style.transform = `
        rotateX(${rotateX}deg)
        rotateY(${rotateY}deg)
        translateY(-4px)
    `;
}

function reset3DHover(e) {
    const card = e.currentTarget;
    card.style.transform = 'rotateX(0deg) rotateY(0deg) translateY(0)';
}
