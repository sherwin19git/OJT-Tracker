// Current User
let currentUser = null;

// Authentication Functions
function switchTab(tab) {
    const loginTab = document.getElementById('loginTab');
    const registerTab = document.getElementById('registerTab');

    if (tab === 'login') {
        loginTab.classList.add('active');
        registerTab.classList.remove('active');
        document.getElementById('loginError').textContent = '';
    } else {
        registerTab.classList.add('active');
        loginTab.classList.remove('active');
        document.getElementById('registerError').textContent = '';
    }
}

function getUsers() {
    const users = localStorage.getItem('ojt_users');
    return users ? JSON.parse(users) : {};
}

function saveUsers(users) {
    localStorage.setItem('ojt_users', JSON.stringify(users));
}

function registerUser(username, password) {
    const users = getUsers();
    const errorEl = document.getElementById('registerError');

    if (!username || !password) {
        errorEl.textContent = 'Please fill in all fields';
        return false;
    }

    if (username.length < 3) {
        errorEl.textContent = 'Username must be at least 3 characters';
        return false;
    }

    if (password.length < 4) {
        errorEl.textContent = 'Password must be at least 4 characters';
        return false;
    }

    if (users[username]) {
        errorEl.textContent = 'Username already exists';
        return false;
    }

    users[username] = {
        password: password,
        createdAt: new Date().toISOString()
    };

    saveUsers(users);
    errorEl.textContent = '';
    errorEl.style.color = '#27ae60';
    errorEl.textContent = 'Account created successfully! Please login.';
    
    setTimeout(() => {
        document.getElementById('regUsername').value = '';
        document.getElementById('regPassword').value = '';
        document.getElementById('regConfirmPassword').value = '';
        switchTab('login');
    }, 1500);

    return true;
}

function loginUser(username, password) {
    const users = getUsers();
    const errorEl = document.getElementById('loginError');

    if (!username || !password) {
        errorEl.textContent = 'Please fill in all fields';
        return false;
    }

    if (!users[username]) {
        errorEl.textContent = 'Username not found';
        return false;
    }

    if (users[username].password !== password) {
        errorEl.textContent = 'Incorrect password';
        return false;
    }

    currentUser = username;
    localStorage.setItem('ojt_currentUser', username);
    errorEl.textContent = '';
    loadUserInterface();
    return true;
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        currentUser = null;
        localStorage.removeItem('ojt_currentUser');
        document.getElementById('mainContainer').style.display = 'none';
        document.getElementById('loginContainer').style.display = 'flex';
        document.getElementById('loginForm')[0].reset();
        document.getElementById('registerForm')[0].reset();
        document.getElementById('loginError').textContent = '';
        document.getElementById('registerError').textContent = '';
    }
}

function loadUserInterface() {
    if (currentUser) {
        document.getElementById('loginContainer').style.display = 'none';
        document.getElementById('mainContainer').style.display = 'block';
        document.getElementById('currentUser').textContent = `Welcome, ${currentUser}!`;
        loadUserData();
        updateCalculations();
        renderDtrTable();
    }
}

// DOM Elements
const requiredHoursInput = document.getElementById('requiredHours');
const completedHoursInput = document.getElementById('completedHours');
const dailyHoursInput = document.getElementById('dailyHours');
const remainingHoursDisplay = document.getElementById('remainingHours');
const remainingDaysDisplay = document.getElementById('remainingDays');
const progressPercentDisplay = document.getElementById('progressPercent');
const progressBar = document.getElementById('progressBar');

// Employee Info Elements
const employeeNameInput = document.getElementById('employeeName');
const employeeDeptInput = document.getElementById('employeeDept');
const employeePosInput = document.getElementById('employeePos');
const trainingPeriodInput = document.getElementById('trainingPeriod');

// DTR Elements
const dtrDateInput = document.getElementById('dtrDate');
const dtrDaySelect = document.getElementById('dtrDay');
const dtrTimeInInput = document.getElementById('dtrTimeIn');
const dtrTimeOutInput = document.getElementById('dtrTimeOut');
const dtrHoursInput = document.getElementById('dtrHours');
const dtrNotesInput = document.getElementById('dtrNotes');
const addDtrBtn = document.getElementById('addDtrBtn');
const clearDtrBtn = document.getElementById('clearDtrBtn');
const dtrTableBody = document.getElementById('dtrTableBody');
const printDtrBtn = document.getElementById('printDtrBtn');
const exportDtrBtn = document.getElementById('exportDtrBtn');
const clearAllDtrBtn = document.getElementById('clearAllDtrBtn');
const logoutBtn = document.getElementById('logoutBtn');

// Data Storage
let dtrEntries = [];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // Check if user is already logged in
    const savedUser = localStorage.getItem('ojt_currentUser');
    if (savedUser) {
        currentUser = savedUser;
        loadUserInterface();
    } else {
        document.getElementById('loginContainer').style.display = 'flex';
        document.getElementById('mainContainer').style.display = 'none';
    }

    setupEventListeners();
    setupLoginListeners();
});

// Set today's date as default
function setTodayDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    dtrDateInput.value = `${year}-${month}-${day}`;
}

// Setup Login Event Listeners
function setupLoginListeners() {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const regConfirmPassword = document.getElementById('regConfirmPassword');

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('loginUsername').value;
        const password = document.getElementById('loginPassword').value;
        if (loginUser(username, password)) {
            loginForm.reset();
        }
    });

    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('regUsername').value;
        const password = document.getElementById('regPassword').value;
        const confirmPassword = regConfirmPassword.value;

        if (password !== confirmPassword) {
            document.getElementById('registerError').textContent = 'Passwords do not match';
            return;
        }

        registerUser(username, password);
    });

    logoutBtn.addEventListener('click', logout);
}

// Event Listeners
function setupEventListeners() {
    requiredHoursInput.addEventListener('change', updateCalculations);
    completedHoursInput.addEventListener('change', updateCalculations);
    dailyHoursInput.addEventListener('change', updateCalculations);

    employeeNameInput.addEventListener('change', saveToLocalStorage);
    employeeDeptInput.addEventListener('change', saveToLocalStorage);
    employeePosInput.addEventListener('change', saveToLocalStorage);
    trainingPeriodInput.addEventListener('change', saveToLocalStorage);

    addDtrBtn.addEventListener('click', addDtrEntry);
    clearDtrBtn.addEventListener('click', clearDtrForm);
    printDtrBtn.addEventListener('click', printDtr);
    exportDtrBtn.addEventListener('click', exportToCSV);
    clearAllDtrBtn.addEventListener('click', clearAllDtr);

    dtrTimeInInput.addEventListener('change', calculateDtrHours);
    dtrTimeOutInput.addEventListener('change', calculateDtrHours);
}

// Hours Calculation
function updateCalculations() {
    const required = parseFloat(requiredHoursInput.value) || 0;
    const completed = parseFloat(completedHoursInput.value) || 0;
    const dailyHours = parseFloat(dailyHoursInput.value) || 8;

    // Calculate remaining hours
    const remaining = Math.max(0, required - completed);
    remainingHoursDisplay.textContent = remaining.toFixed(2);

    // Calculate remaining days
    const remainingDays = dailyHours > 0 ? Math.ceil(remaining / dailyHours) : 0;
    remainingDaysDisplay.textContent = remainingDays;

    // Calculate progress percentage
    const progress = required > 0 ? (completed / required) * 100 : 0;
    const progressValue = Math.min(100, progress);
    progressPercentDisplay.textContent = progressValue.toFixed(1) + '%';

    // Update progress bar
    progressBar.style.width = progressValue + '%';
    progressBar.textContent = progressValue > 10 ? progressValue.toFixed(0) + '%' : '';

    // Add color to progress bar based on percentage
    if (progressValue < 33) {
        progressBar.style.background = '#e74c3c';
    } else if (progressValue < 66) {
        progressBar.style.background = '#f39c12';
    } else {
        progressBar.style.background = '#27ae60';
    }
}

// Calculate DTR Hours
function calculateDtrHours() {
    const timeIn = dtrTimeInInput.value;
    const timeOut = dtrTimeOutInput.value;

    if (timeIn && timeOut) {
        const [inHours, inMinutes] = timeIn.split(':').map(Number);
        const [outHours, outMinutes] = timeOut.split(':').map(Number);

        let timeInMinutes = inHours * 60 + inMinutes;
        let timeOutMinutes = outHours * 60 + outMinutes;

        // Handle case where time out is next day
        if (timeOutMinutes < timeInMinutes) {
            timeOutMinutes += 24 * 60;
        }

        const diffMinutes = timeOutMinutes - timeInMinutes;
        const hours = (diffMinutes / 60).toFixed(2);

        dtrHoursInput.value = hours;
    } else {
        dtrHoursInput.value = '';
    }
}

// Add DTR Entry
function addDtrEntry() {
    const date = dtrDateInput.value;
    const day = dtrDaySelect.value;
    const timeIn = dtrTimeInInput.value;
    const timeOut = dtrTimeOutInput.value;
    const hours = parseFloat(dtrHoursInput.value) || 0;
    const notes = dtrNotesInput.value.trim();

    // Validation
    if (!date || !day || !timeIn || !timeOut) {
        alert('Please fill in all required fields (Date, Day, Time In, Time Out)');
        return;
    }

    if (hours <= 0) {
        alert('Hours worked must be greater than 0');
        return;
    }

    // Create entry object
    const entry = {
        id: Date.now(),
        date: date,
        day: day,
        timeIn: timeIn,
        timeOut: timeOut,
        hours: hours,
        notes: notes
    };

    // Add to array
    dtrEntries.push(entry);
    dtrEntries.sort((a, b) => new Date(b.date) - new Date(a.date));

    // Save and update
    saveToLocalStorage();
    renderDtrTable();
    clearDtrForm();
    updateCompletedHours();

    // Show success message
    showNotification('Entry added successfully!');
}

// Clear DTR Form
function clearDtrForm() {
    dtrDateInput.value = '';
    setTodayDate();
    dtrDaySelect.value = '';
    dtrTimeInInput.value = '';
    dtrTimeOutInput.value = '';
    dtrHoursInput.value = '';
    dtrNotesInput.value = '';
}

// Render DTR Table
function renderDtrTable() {
    if (dtrEntries.length === 0) {
        dtrTableBody.innerHTML = '<tr class="empty-row"><td colspan="7">No entries yet. Add your first DTR entry above!</td></tr>';
        return;
    }

    dtrTableBody.innerHTML = dtrEntries.map(entry => `
        <tr>
            <td>${formatDate(entry.date)}</td>
            <td>${entry.day}</td>
            <td>${entry.timeIn}</td>
            <td>${entry.timeOut}</td>
            <td><strong>${entry.hours.toFixed(2)}</strong> hrs</td>
            <td>${truncateText(entry.notes, 50)}</td>
            <td><button class="delete-btn" onclick="deleteDtrEntry(${entry.id})">Delete</button></td>
        </tr>
    `).join('');
}

// Delete DTR Entry
function deleteDtrEntry(id) {
    if (confirm('Are you sure you want to delete this entry?')) {
        dtrEntries = dtrEntries.filter(entry => entry.id !== id);
        saveToLocalStorage();
        renderDtrTable();
        updateCompletedHours();
        showNotification('Entry deleted successfully!');
    }
}

// Update Completed Hours from DTR
function updateCompletedHours() {
    const totalHours = dtrEntries.reduce((sum, entry) => sum + entry.hours, 0);
    completedHoursInput.value = totalHours.toFixed(2);
    updateCalculations();
}

// Clear All DTR Entries
function clearAllDtr() {
    if (confirm('Are you sure you want to delete all DTR entries? This cannot be undone!')) {
        dtrEntries = [];
        saveToLocalStorage();
        renderDtrTable();
        updateCompletedHours();
        showNotification('All entries cleared!');
    }
}

// Print DTR
function printDtr() {
    // Prepare print data
    const required = parseFloat(requiredHoursInput.value) || 0;
    const completed = parseFloat(completedHoursInput.value) || 0;
    const daily = parseFloat(dailyHoursInput.value) || 8;
    const remaining = Math.max(0, required - completed);
    const remainingDays = daily > 0 ? Math.ceil(remaining / daily) : 0;

    // Get employee info
    const empName = employeeNameInput.value || '[Employee Name]';
    const empDept = employeeDeptInput.value || '[Department]';
    const empPos = employeePosInput.value || '[Position]';
    const period = trainingPeriodInput.value || '[Period]';

    // Populate employee info
    document.getElementById('printEmployeeName').textContent = empName;
    document.getElementById('printDepartment').textContent = empDept;
    document.getElementById('printPosition').textContent = empPos;
    document.getElementById('printPeriod').textContent = period;
    document.getElementById('printReqHours').textContent = required.toFixed(2) + ' hrs';
    document.getElementById('printCompHours').textContent = completed.toFixed(2) + ' hrs';
    document.getElementById('printRemHours').textContent = remaining.toFixed(2) + ' hrs';

    // Calculate total hours from entries
    const totalHours = dtrEntries.reduce((sum, entry) => sum + entry.hours, 0);
    
    // Populate print table
    const printTableBody = document.getElementById('printTableBody');
    if (dtrEntries.length === 0) {
        printTableBody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 20px;">No entries to display</td></tr>';
    } else {
        printTableBody.innerHTML = dtrEntries.map(entry => `
            <tr>
                <td>${formatDate(entry.date)}</td>
                <td>${entry.day}</td>
                <td>${entry.timeIn}</td>
                <td>${entry.timeOut}</td>
                <td style="text-align: center;">${entry.hours.toFixed(2)}</td>
                <td>${entry.notes}</td>
            </tr>
        `).join('');
    }

    // Set total hours
    document.getElementById('printTotalHours').textContent = totalHours.toFixed(2);
    document.getElementById('printDateStamp').textContent = new Date().toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' });

    // Print
    setTimeout(() => {
        window.print();
    }, 100);
}

// Export to CSV
function exportToCSV() {
    if (dtrEntries.length === 0) {
        alert('No entries to export!');
        return;
    }

    const required = parseFloat(requiredHoursInput.value) || 0;
    const completed = parseFloat(completedHoursInput.value) || 0;
    const daily = parseFloat(dailyHoursInput.value) || 8;
    const remaining = Math.max(0, required - completed);
    const remainingDays = daily > 0 ? Math.ceil(remaining / daily) : 0;

    // Create CSV header with summary
    let csv = 'OJT TRACKER EXPORT\n';
    csv += `Export Date,${new Date().toLocaleDateString()}\n`;
    csv += `Required Hours,${required.toFixed(2)}\n`;
    csv += `Completed Hours,${completed.toFixed(2)}\n`;
    csv += `Remaining Hours,${remaining.toFixed(2)}\n`;
    csv += `Remaining Days,${remainingDays}\n\n`;

    // Add table header
    csv += 'Date,Day,Time In,Time Out,Hours,Notes\n';

    // Add rows
    dtrEntries.forEach(entry => {
        csv += `${entry.date},${entry.day},${entry.timeIn},${entry.timeOut},${entry.hours.toFixed(2)},"${entry.notes.replace(/"/g, '""')}"\n`;
    });

    // Download file
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `OJT-Tracker-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);

    showNotification('DTR exported successfully!');
}

// Local Storage
function getUserStorageKey(key) {
    return `ojt_${currentUser}_${key}`;
}

function saveToLocalStorage() {
    if (!currentUser) return;
    
    localStorage.setItem(getUserStorageKey('dtrEntries'), JSON.stringify(dtrEntries));
    localStorage.setItem(getUserStorageKey('requiredHours'), requiredHoursInput.value);
    localStorage.setItem(getUserStorageKey('completedHours'), completedHoursInput.value);
    localStorage.setItem(getUserStorageKey('dailyHours'), dailyHoursInput.value);
    localStorage.setItem(getUserStorageKey('employeeName'), employeeNameInput.value);
    localStorage.setItem(getUserStorageKey('employeeDept'), employeeDeptInput.value);
    localStorage.setItem(getUserStorageKey('employeePos'), employeePosInput.value);
    localStorage.setItem(getUserStorageKey('trainingPeriod'), trainingPeriodInput.value);
}

function loadFromLocalStorage() {
    if (!currentUser) return;

    setTodayDate();

    const savedEntries = localStorage.getItem(getUserStorageKey('dtrEntries'));
    const savedRequired = localStorage.getItem(getUserStorageKey('requiredHours'));
    const savedCompleted = localStorage.getItem(getUserStorageKey('completedHours'));
    const savedDaily = localStorage.getItem(getUserStorageKey('dailyHours'));
    const savedName = localStorage.getItem(getUserStorageKey('employeeName'));
    const savedDept = localStorage.getItem(getUserStorageKey('employeeDept'));
    const savedPos = localStorage.getItem(getUserStorageKey('employeePos'));
    const savedPeriod = localStorage.getItem(getUserStorageKey('trainingPeriod'));

    if (savedEntries) {
        dtrEntries = JSON.parse(savedEntries);
    }

    if (savedRequired) {
        requiredHoursInput.value = savedRequired;
    }

    if (savedCompleted) {
        completedHoursInput.value = savedCompleted;
    }

    if (savedDaily) {
        dailyHoursInput.value = savedDaily;
    }

    if (savedName) {
        employeeNameInput.value = savedName;
    }

    if (savedDept) {
        employeeDeptInput.value = savedDept;
    }

    if (savedPos) {
        employeePosInput.value = savedPos;
    }

    if (savedPeriod) {
        trainingPeriodInput.value = savedPeriod;
    }
}

function loadUserData() {
    loadFromLocalStorage();
}

// Utility Functions
function formatDate(dateString) {
    const date = new Date(dateString + 'T00:00:00');
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function truncateText(text, maxLength) {
    if (!text) return '-';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

function showNotification(message) {
    // Create a simple notification
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #11998e;
        color: white;
        padding: 15px 25px;
        border-radius: 8px;
        box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
        z-index: 10000;
        font-weight: 600;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);

    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Auto-save when inputs change
requiredHoursInput.addEventListener('change', saveToLocalStorage);
completedHoursInput.addEventListener('change', saveToLocalStorage);
dailyHoursInput.addEventListener('change', saveToLocalStorage);
employeeNameInput.addEventListener('change', saveToLocalStorage);
employeeDeptInput.addEventListener('change', saveToLocalStorage);
employeePosInput.addEventListener('change', saveToLocalStorage);
trainingPeriodInput.addEventListener('change', saveToLocalStorage);
