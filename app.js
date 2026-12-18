const SUPABASE_URL = "https://" + "hfzwdkkesmphmhioowug" + ".supabase.co";
const SUPABASE_KEY = "sb_publishable_Lqyt7fflfk3lH3EtTIApzQ_mBpO4g54";

let maliciousDomains = ["free-iphone-win.com", "bank-update-login.net", "claim-prize-eg.xyz"];

// قاعدة بيانات المستخدمين والصلاحيات (مدير النظام vs مستخدم عادي)
const systemUsers = [
    { username: "admin", password: "admin123", role: "admin", title: "مدير النظام (Admin)" },
    { username: "user", password: "user123", role: "user", title: "مستخدم مسجل (User)" }
];

// جلب الروابط المحظورة من قاعدة بيانات Supabase عند فتح الموقع
async function fetchDomainsFromDB() {
    try {
        const res = await fetch(`${SUPABASE_URL}/rest/v1/malicious_domains?select=domain`, {
            headers: {
                "apikey": SUPABASE_KEY,
                "Authorization": `Bearer ${SUPABASE_KEY}`
            }
        });
        if (res.ok) {
            const data = await res.json();
            const dbDomains = data.map(item => item.domain.toLowerCase());
            maliciousDomains = [...new Set([...maliciousDomains, ...dbDomains])];
            updateBannedList();
        }
    } catch (err) {
        console.error("خطأ في الاتصال بقاعدة البيانات:", err);
    }
}

fetchDomainsFromDB();

// إضافة نطاق محظور جديد إلى قاعدة بيانات Supabase (صلاحية المدير)
async function addBannedDomain() {
    const input = document.getElementById('newBannedDomain');
    const domain = input.value.trim().toLowerCase();
    const msg = document.getElementById('adminMsg');
    if (!domain) return;

    msg.innerHTML = '<span style="color:#38bdf8;">جاري الحفظ في السحابة...</span>';
    try {
        const res = await fetch(`${SUPABASE_URL}/rest/v1/malicious_domains`, {
            method: "POST",
            headers: {
                "apikey": SUPABASE_KEY,
                "Authorization": `Bearer ${SUPABASE_KEY}`,
                "Content-Type": "application/json",
                "Prefer": "return=minimal"
            },
            body: JSON.stringify({ domain: domain })
        });
        if (res.ok) {
            maliciousDomains.push(domain);
            input.value = '';
            msg.innerHTML = '<span style="color:#34d399;">✅ تم حفظ النطاق في قاعدة البيانات بنجاح!</span>';
            updateBannedList();
        } else {
            msg.innerHTML = '<span style="color:#f87171;">❌ تعذر الحفظ، تأكد من إيقاف RLS في الجدول.</span>';
        }
    } catch {
        msg.innerHTML = '<span style="color:#f87171;">❌ خطأ في الاتصال بالشبكة.</span>';
    }
}

function updateBannedList() {
    const listDiv = document.getElementById('bannedList');
    if (listDiv) {
        listDiv.innerHTML = `<b>النطاقات المسجلة في قاعدة البيانات (${maliciousDomains.length}):</b> ` + maliciousDomains.join(' ، ');
    }
}

// فحص الروابط المشبوهة
async function checkUrl() {
    const urlInput = document.getElementById('urlInput').value.trim().toLowerCase();
    const resultDiv = document.getElementById('urlResult');
    if (!urlInput) {
        resultDiv.innerHTML = '<div class="alert alert-warning">يرجى إدخال رابط أولاً.</div>';
        return;
    }
    
    await fetchDomainsFromDB();

    let reasons = [];
    if (!urlInput.startsWith('https://')) reasons.push("لا يستخدم بروتوكول التشفير الآمن (HTTPS).");
    if (urlInput.includes('@') || urlInput.split('.').length > 4) reasons.push("هيكل الرابط يحتوي على تمويه شائع في التصيد.");
    if (maliciousDomains.some(domain => urlInput.includes(domain))) reasons.push("هذا النطاق مسجل في قاعدة بيانات التهديدات المحظورة!");

    if (reasons.length > 0) {
        resultDiv.innerHTML = `<div class="alert alert-danger"><b>⚠️ تحذير: رابط مشبوه!</b><ul style="margin:5px 0 0 0; padding-right:20px;">${reasons.map(r => `<li>${r}</li>`).join('')}</ul></div>`;
    } else {
        resultDiv.innerHTML = `<div class="alert alert-success"><b>✅ يبدو الرابط آمناً مبدئياً.</b><br>تم فحصه مقابل قاعدة البيانات السحابية ولا يطابق أنماط التصيد.</div>`;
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

// دالة تسجيل الدخول والتحقق من الصلاحيات
function loginUser() {
    const uname = document.getElementById('usernameInput').value.trim().toLowerCase();
    const upass = document.getElementById('userPassInput').value.trim();
    const errorDiv = document.getElementById('loginError');

    const foundUser = systemUsers.find(u => u.username === uname && u.password === upass);

    if (!foundUser) {
        errorDiv.innerText = "❌ اسم المستخدم أو كلمة المرور غير صحيحة!";
        return;
    }

    errorDiv.innerText = "";
    document.getElementById('userStatus').innerText = foundUser.title;
    document.getElementById('loginBtn').innerText = 'تبديل الحساب';

    if (foundUser.role === 'admin') {
        document.getElementById('adminBtn').classList.remove('hidden');
        fetchDomainsFromDB();
    } else {
        document.getElementById('adminBtn').classList.add('hidden');
        document.getElementById('adminPanel').classList.add('hidden');
    }
    toggleModal(false);
}

function toggleAdminPanel() {
    document.getElementById('adminPanel').classList.toggle('hidden');
}
