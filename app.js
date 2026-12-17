let maliciousDomains = ["free-iphone-win.com", "bank-update-login.net", "claim-prize-eg.xyz", "bit.ly/fake-offer"];

function checkUrl() {
    const urlInput = document.getElementById('urlInput').value.trim().toLowerCase();
    const resultDiv = document.getElementById('urlResult');
    if (!urlInput) {
        resultDiv.innerHTML = '<div class="alert alert-warning">يرجى إدخال رابط أولاً.</div>';
        return;
    }
    let reasons = [];
    if (!urlInput.startsWith('https://')) reasons.push("لا يستخدم بروتوكول التشفير الآمن (HTTPS).");
    if (urlInput.includes('@') || urlInput.split('.').length > 4) reasons.push("هيكل الرابط يحتوي على تمويه شائع في التصيد.");
    if (maliciousDomains.some(domain => urlInput.includes(domain))) reasons.push("النطاق مسجل في قائمة التهديدات المحظورة!");

    if (reasons.length > 0) {
        resultDiv.innerHTML = `<div class="alert alert-danger"><b>⚠️ تحذير: رابط مشبوه!</b><ul style="margin:5px 0 0 0; padding-right:20px;">${reasons.map(r => `<li>${r}</li>`).join('')}</ul></div>`;
    } else {
        resultDiv.innerHTML = `<div class="alert alert-success"><b>✅ يبدو الرابط آمناً مبدئياً.</b><br>يستخدم اتصالاً مشفراً ولا يطابق أنماط التصيد.</div>`;
    }
}

function generatePassword() {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";
    let pass = "";
    for (let i = 0; i < 16; i++) pass += chars.charAt(Math.floor(Math.random() * chars.length));
    document.getElementById('passInput').value = pass;
    checkPassStrength();
}

function checkPassStrength() {
    const val = document.getElementById('passInput').value;
    const div = document.getElementById('passStrength');
    if (!val) div.innerHTML = '';
    else if (val.length < 8) div.innerHTML = '<span style="color:#f87171;">ضعيفة جداً (أقل من 8 أحرف)</span>';
    else if (/[A-Z]/.test(val) && /[0-9]/.test(val) && /[^A-Za-z0-9]/.test(val)) div.innerHTML = '<span style="color:#34d399;">قوية جداً ومقاومة للاختراق 🛡️</span>';
    else div.innerHTML = '<span style="color:#fbbf24;">متوسطة (أضف أرقاماً ورموزاً لتقويتها)</span>';
}

function encryptMessage() {
    const text = document.getElementById('secretText').value;
    const out = document.getElementById('cryptoOutput');
    if (!text) return;
    const encoded = btoa(unescape(encodeURIComponent("PS_SEC:" + text)));
    out.classList.remove('hidden');
    out.innerHTML = `<b>النص المشفر:</b><br>${encoded}`;
}

function decryptMessage() {
    const text = document.getElementById('secretText').value.trim();
    const out = document.getElementById('cryptoOutput');
    if (!text) return;
    try {
        const decoded = decodeURIComponent(escape(atob(text)));
        if (decoded.startsWith("PS_SEC:")) {
            out.classList.remove('hidden');
            out.innerHTML = `<b>الرسالة الأصلية:</b><br>${decoded.replace("PS_SEC:", "")}`;
        } else throw new Error();
    } catch {
        out.classList.remove('hidden');
        out.innerHTML = `<span style="color:#f87171;">خطأ: النص غير مشفر بواسطة درع الخصوصية.</span>`;
    }
}

function toggleModal(show) {
    document.getElementById('authModal').classList.toggle('hidden', !show);
}

function loginUser() {
    const email = document.getElementById('userEmail').value.trim().toLowerCase();
    if (!email) return;
    document.getElementById('userStatus').innerText = email;
    document.getElementById('loginBtn').innerText = 'تبديل الحساب';
    if (email === 'admin@shield.com') {
        document.getElementById('adminBtn').classList.remove('hidden');
        updateBannedList();
    } else {
        document.getElementById('adminBtn').classList.add('hidden');
        document.getElementById('adminPanel').classList.add('hidden');
    }
    toggleModal(false);
}

function toggleAdminPanel() {
    document.getElementById('adminPanel').classList.toggle('hidden');
}

function addBannedDomain() {
    const domain = document.getElementById('newBannedDomain').value.trim().toLowerCase();
    if (domain && !maliciousDomains.includes(domain)) {
        maliciousDomains.push(domain);
        document.getElementById('newBannedDomain').value = '';
        updateBannedList();
    }
}

function updateBannedList() {
    document.getElementById('bannedList').innerHTML = `<b>النطاقات المحظورة حالياً (${maliciousDomains.length}):</b> ` + maliciousDomains.join(' ، ');
}
