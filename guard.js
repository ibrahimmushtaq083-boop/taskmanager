// ============================================
// ROUTE PROTECTION
// ============================================

const PROTECTED_PAGES = ['dashboard.html'];
const GUEST_ONLY_PAGES = ['login.html', 'register.html'];
const VERIFY_PAGE = 'verify.html';

function getCurrentPageName() {
    const path = window.location.pathname;
    return path.substring(path.lastIndexOf('/') + 1) || 'index.html';
}

function redirect(page) {
    window.location.href = page;
}

function showToast(message, type = "info") {
    // Remove existing toasts
    const existing = document.querySelector('.auth-toast');
    if (existing) existing.remove();
    
    const toast = document.createElement('div');
    toast.className = `auth-toast fixed top-4 right-4 z-50 px-6 py-3 rounded-lg text-white font-medium shadow-lg transform transition-all duration-300 translate-y-0 opacity-100`;
    
    if (type === "success") toast.classList.add('bg-green-600');
    else if (type === "error") toast.classList.add('bg-red-600');
    else if (type === "warning") toast.classList.add('bg-yellow-600');
    else toast.classList.add('bg-blue-600');
    
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(-20px)';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function initGuard() {
    const currentPage = getCurrentPageName();
    const user = getCurrentUser();
    
    // Case 1: Protected page, no user
    if (PROTECTED_PAGES.includes(currentPage) && !user) {
        showToast("Please login to continue", "warning");
        redirect('login.html');
        return;
    }
    
    // Case 2: Protected page, user not verified
    if (PROTECTED_PAGES.includes(currentPage) && user && !user.isVerified) {
        showToast("Please verify your email first", "warning");
        redirect('verify.html');
        return;
    }
    
    // Case 3: Guest page, but user is logged in and verified
    if (GUEST_ONLY_PAGES.includes(currentPage) && user && user.isVerified) {
        redirect('dashboard.html');
        return;
    }
    
    // Case 4: Verify page, but user is already verified
    if (currentPage === VERIFY_PAGE && user && user.isVerified) {
        redirect('dashboard.html');
        return;
    }
    
    // Case 5: Verify page, but no user
    if (currentPage === VERIFY_PAGE && !user) {
        redirect('login.html');
        return;
    }
    
    // Update UI if user exists
    if (user) {
        updateUserUI(user);
    }
}

function updateUserUI(user) {
    document.querySelectorAll('.user-name').forEach(el => el.textContent = user.name);
    document.querySelectorAll('.user-email').forEach(el => el.textContent = user.email);
    document.querySelectorAll('.user-avatar').forEach(el => {
        el.textContent = getInitials(user.name);
    });
}

function getInitials(name) {
    const words = name.split(' ');
    if (words.length >= 2) {
        return (words[0][0] + words[words.length-1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
}

// Run guard when DOM is loaded
document.addEventListener('DOMContentLoaded', initGuard);