// ============================================
// AUTH SYSTEM - LocalStorage Based
// ============================================

// Dummy users data for demo
const DUMMY_USERS = [
    {
        id: "user_1703123456",
        name: "John Doe",
        email: "john@example.com",
        password: "hash_5f4dcc3b5aa765d61d8327deb882cf99", // "password" hashed
        isVerified: true,
        createdAt: "2025-01-27"
    }
];

// Initialize dummy data if empty
function initDummyData() {
    if (!localStorage.getItem('users')) {
        localStorage.setItem('users', JSON.stringify(DUMMY_USERS));
    }
}

function simpleHash(password) {
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
        const char = password.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return "hash_" + Math.abs(hash).toString(16);
}

function getUsers() {
    const users = localStorage.getItem('users');
    return users ? JSON.parse(users) : [];
}

function saveUsers(users) {
    localStorage.setItem('users', JSON.stringify(users));
}

function getCurrentUser() {
    const user = localStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
}

function setCurrentUser(user) {
    const safeUser = {
        id: user.id,
        name: user.name,
        email: user.email,
        isVerified: user.isVerified
    };
    localStorage.setItem('currentUser', JSON.stringify(safeUser));
}

function clearCurrentUser() {
    localStorage.removeItem('currentUser');
}

function generateId() {
    return 'user_' + Date.now();
}

function generateVerificationCode() {
    // 5 digit code to match your 5 input boxes
    return Math.floor(10000 + Math.random() * 90000).toString();
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// ============================================
// AUTH FUNCTIONS
// ============================================

function register(name, email, password) {
    if (!name || name.trim().length < 2) {
        return { success: false, error: "Name must be at least 2 characters" };
    }
    
    if (!isValidEmail(email)) {
        return { success: false, error: "Invalid email address" };
    }
    
    if (password.length < 6) {
        return { success: false, error: "Password must be at least 6 characters" };
    }
    
    const users = getUsers();
    const existingUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (existingUser) {
        return { success: false, error: "Email already registered" };
    }
    
    const newUser = {
        id: generateId(),
        name: name.trim(),
        email: email.toLowerCase().trim(),
        password: simpleHash(password),
        isVerified: false,
        verificationCode: generateVerificationCode(),
        createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    saveUsers(users);
    setCurrentUser(newUser);
    
    return { 
        success: true, 
        message: "Account created! Please verify your email.",
        verificationCode: newUser.verificationCode
    };
}

function login(email, password) {
    if (!email || !password) {
        return { success: false, error: "Email and password are required" };
    }
    
    const users = getUsers();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (!user) {
        return { success: false, error: "No account found with this email" };
    }
    
    if (user.password !== simpleHash(password)) {
        return { success: false, error: "Incorrect password" };
    }
    
    if (!user.isVerified) {
        setCurrentUser(user);
        return { 
            success: false, 
            error: "Please verify your email first",
            needsVerification: true,
            verificationCode: user.verificationCode
        };
    }
    
    setCurrentUser(user);
    return { success: true, message: "Login successful!" };
}

function verifyEmail(code) {
    const currentUser = getCurrentUser();
    
    if (!currentUser) {
        return { success: false, error: "No user logged in" };
    }
    
    if (currentUser.isVerified) {
        return { success: true, message: "Already verified!" };
    }
    
    const users = getUsers();
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    
    if (userIndex === -1) {
        return { success: false, error: "User not found" };
    }
    
    const user = users[userIndex];
    
    if (user.verificationCode !== code) {
        return { success: false, error: "Invalid verification code" };
    }
    
    users[userIndex].isVerified = true;
    users[userIndex].verificationCode = null;
    saveUsers(users);
    
    setCurrentUser(users[userIndex]);
    
    return { success: true, message: "Email verified successfully!" };
}

function logout() {
    clearCurrentUser();
    return { success: true, message: "Logged out successfully" };
}

function resendCode() {
    const currentUser = getCurrentUser();
    if (!currentUser) return { success: false, error: "No user logged in" };
    
    const users = getUsers();
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    
    if (userIndex === -1) return { success: false, error: "User not found" };
    
    const newCode = generateVerificationCode();
    users[userIndex].verificationCode = newCode;
    saveUsers(users);
    
    // Update current user session
    const updatedUser = users[userIndex];
    setCurrentUser(updatedUser);
    
    return { success: true, verificationCode: newCode };
}

// Initialize on load
initDummyData();