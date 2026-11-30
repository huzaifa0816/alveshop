// ===============================
// SUPABASE CONFIGURATION
// ===============================

const SUPABASE_URL = "https://lvjcvmpytnwweckrhtjf.supabase.co";
const SUPABASE_KEY = "sb_publishable_g8SteLwdjRXBY-BFjXr7_g_NbKk_wt-";

const supabaseClient = supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);


// ===============================
// BUY PRODUCT
// ===============================

window.buy = function (product) {
  alert(
    product +
    " selected!\n\nConnect your payment gateway here to complete checkout."
  );
};


// ===============================
// AUTH MODAL
// ===============================

window.openAuthModal = function () {
  const modal = document.getElementById("authModal");

  if (modal) {
    modal.classList.add("show");
    window.showLogin();
  }
};

window.closeAuthModal = function () {
  const modal = document.getElementById("authModal");

  if (modal) {
    modal.classList.remove("show");
  }
};


// ===============================
// LOGIN / REGISTER TABS
// ===============================

window.showLogin = function () {
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  const loginTab = document.getElementById("loginTab");
  const registerTab = document.getElementById("registerTab");

  if (loginForm) loginForm.style.display = "block";
  if (registerForm) registerForm.style.display = "none";

  if (loginTab) loginTab.classList.add("active");
  if (registerTab) registerTab.classList.remove("active");
};

window.showRegister = function () {
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  const loginTab = document.getElementById("loginTab");
  const registerTab = document.getElementById("registerTab");

  if (loginForm) loginForm.style.display = "none";
  if (registerForm) registerForm.style.display = "block";

  if (loginTab) loginTab.classList.remove("active");
  if (registerTab) registerTab.classList.add("active");
};


// ===============================
// LOGIN USER
// ===============================

window.loginUser = async function () {
  const email = document.getElementById("loginEmail")?.value.trim();
  const password = document.getElementById("loginPassword")?.value;

  if (!email || !password) {
    alert("Please enter your email and password.");
    return;
  }

  const { data, error } =
    await supabaseClient.auth.signInWithPassword({
      email: email,
      password: password
    });

  if (error) {
    alert("Login failed: " + error.message);
    return;
  }

  alert("Login successful! Welcome to ALVE SHOP.");

  window.closeAuthModal();

  console.log("Logged in user:", data.user);

  await updateAuthButton();
};


// ===============================
// REGISTER USER
// ===============================

window.registerUser = async function () {
  const email = document.getElementById("registerEmail")?.value.trim();
  const password = document.getElementById("registerPassword")?.value;
  const confirmPassword = document.getElementById("registerConfirm")?.value;

  if (!email || !password || !confirmPassword) {
    alert("Please fill in all fields.");
    return;
  }

  if (password !== confirmPassword) {
    alert("Passwords do not match.");
    return;
  }

  if (password.length < 6) {
    alert("Password must be at least 6 characters.");
    return;
  }

  const { data, error } = await supabaseClient.auth.signUp({
    email: email,
    password: password
  });

  if (error) {
    alert("Registration failed: " + error.message);
    return;
  }

  alert(
    "Account created successfully!\n\nPlease check your email to confirm your account."
  );

  window.showLogin();
};


// ===============================
// UPDATE LOGIN BUTTON
// ===============================

async function updateAuthButton() {
  const loginButton = document.querySelector(".login-btn");

  if (!loginButton) return;

  const { data: { session } } =
    await supabaseClient.auth.getSession();

  if (session) {
    loginButton.textContent = "My Account";

    loginButton.onclick = function (e) {
      e.preventDefault();
      e.stopPropagation();
      window.showAccountMenu();
    };

  } else {
    loginButton.textContent = "Login";

    loginButton.onclick = function (e) {
      e.preventDefault();
      e.stopPropagation();
      window.playLoginAnimation();
    };
  }
}


// ===============================
// AUTH STATE CHANGE
// ===============================

supabaseClient.auth.onAuthStateChange(function () {
  updateAuthButton();
});

document.addEventListener("DOMContentLoaded", function () {
  updateAuthButton();
});


// ===============================
// ACCOUNT MENU
// ===============================

window.showAccountMenu = function () {
  const existing = document.getElementById("accountMenu");

  if (existing) {
    existing.remove();
    return;
  }

  const menu = document.createElement("div");
  menu.id = "accountMenu";

  menu.innerHTML = `
    <div class="account-menu-title">My Account</div>

    <div class="account-menu-email" id="accountEmail">
      Loading...
    </div>

    <hr>

    <button onclick="showProfile()">
      👤 Profile
    </button>
<button onclick="openWallet()">
  💰 Wallet
</button>
    <button onclick="showOrders()">
      📦 My Orders
    </button>

    <button onclick="showDownloads()">
      💾 Downloads
    </button>

    <hr>

    <button onclick="logoutUser()">
      🚪 Logout
    </button>
  `;

  document.body.appendChild(menu);

  supabaseClient.auth.getUser().then(({ data, error }) => {
    const emailElement = document.getElementById("accountEmail");

    if (emailElement && data.user) {
      emailElement.textContent = data.user.email;
    }
  });
};


// ===============================
// PROFILE
// ===============================

window.showProfile = async function () {
  const { data, error } = await supabaseClient.auth.getUser();

  if (error || !data.user) {
    alert("Please login first.");
    return;
  }

  const user = data.user;

  const existing = document.getElementById("profilePanel");

  if (existing) existing.remove();

  const panel = document.createElement("div");
  panel.id = "profilePanel";

  panel.innerHTML = `
    <div class="profile-box">
      <button class="profile-close" onclick="closeProfile()">×</button>

      <h2>My Profile</h2>

      <div class="profile-avatar">👤</div>

      <div class="profile-info">
        <label>Email Address</label>
        <div id="profileUserEmail"></div>
      </div>

      <div class="profile-info">
        <label>Account Status</label>
        <div class="verified">✓ Active Account</div>
      </div>

      <button class="profile-close-btn" onclick="closeProfile()">
        Close
      </button>
    </div>
  `;

  document.body.appendChild(panel);

  const emailElement = document.getElementById("profileUserEmail");

  if (emailElement) {
    emailElement.textContent = user.email;
  }
};

window.closeProfile = function () {
  const panel = document.getElementById("profilePanel");

  if (panel) panel.remove();
};


// ===============================
// MY ORDERS
// ===============================

window.showOrders = async function () {
  const { data: { user }, error: userError } =
    await supabaseClient.auth.getUser();

  if (userError || !user) {
    alert("Please login first.");
    return;
  }

  const { data: orders, error } = await supabaseClient
    .from("orders")
    .select("id, product_name, amount, status, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    alert("Could not load orders: " + error.message);
    return;
  }

  if (!orders || orders.length === 0) {
    alert("My Orders\n\nYou don't have any orders yet.");
    return;
  }

  let message = "MY ORDERS\n\n";

  orders.forEach((order, index) => {
    message +=
      `${index + 1}. ${order.product_name}\n` +
      `Amount: $${order.amount}\n` +
      `Status: ${order.status}\n` +
      `Date: ${new Date(order.created_at).toLocaleDateString()}\n\n`;
  });

  alert(message);
};


// ===============================
// DOWNLOADS
// ===============================

window.showDownloads = function () {
  alert("Downloads\n\nYour purchased products will appear here.");
};


// ===============================
// LOGOUT
// ===============================

window.logoutUser = async function () {
  const { error } = await supabaseClient.auth.signOut();

  if (error) {
    alert("Logout failed: " + error.message);
    return;
  }

  const menu = document.getElementById("accountMenu");

  if (menu) menu.remove();

  await updateAuthButton();

  alert("Logged out successfully.");
};


// ===============================
// CLOSE ACCOUNT MENU OUTSIDE CLICK
// ===============================

document.addEventListener("click", function (e) {
  const menu = document.getElementById("accountMenu");

  if (!menu) return;

  if (menu.contains(e.target)) return;

  const accountButton = e.target.closest(".login-btn");

  if (accountButton && accountButton.textContent.includes("My Account")) {
    return;
  }

  menu.remove();
});


// ===============================
// LOGIN ANIMATION
// ===============================

window.playLoginAnimation = function () {
  if (document.querySelector(".login-animation-overlay")) {
    return;
  }

  const overlay = document.createElement("div");

  overlay.className = "login-animation-overlay";

  overlay.innerHTML = `
    <div class="login-animation-scene">

      <div class="login-animation-text">
        <span>Welcome</span> to ALVE SHOP
      </div>

      <div class="magic-person">
        🚶
      </div>

      <div class="magic-bag">
        💼
      </div>

      <div class="magic-sparkles">
        🪄✨
      </div>

      <div class="magic-light"></div>

    </div>
  `;

  document.body.appendChild(overlay);

  setTimeout(() => {
    overlay.style.transition = "opacity 0.7s ease";
    overlay.style.opacity = "0";

    setTimeout(() => {
      overlay.remove();
      window.openAuthModal();
    }, 700);

  }, 8500);
};
