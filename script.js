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

  window.closeAuthModal();
console.log("Logged in user:", data.user);
await updateAuthButton();
};


// ===============================
// REGISTER USER
// ===============================

window.registerUser = async function () {
  const firstName = document.getElementById("registerFirstName")?.value.trim();
const lastName = document.getElementById("registerLastName")?.value.trim();
const phone = document.getElementById("registerPhone")?.value.trim();
  const email = document.getElementById("registerEmail")?.value.trim();
  const password = document.getElementById("registerPassword")?.value;
  const confirmPassword = document.getElementById("registerConfirm")?.value;

if (!firstName || !lastName || !phone || !email || !password || !confirmPassword) {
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
  password: password,
  options: {
    data: {
      first_name: firstName,
      last_name: lastName,
      phone: phone
    }
  }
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

  const { data: { session } } = await supabaseClient.auth.getSession();

  // Remove old account navigation if it exists
  document.getElementById("accountQuickLinks")?.remove();

  if (session) {
 const registerButton = document.querySelector(".register-btn");

if (registerButton) {
  registerButton.style.setProperty("display", "none", "important");
}
    loginButton.textContent = "My Account";

    loginButton.onclick = function (e) {
      e.preventDefault();
      e.stopPropagation();
      showAccountMenu();
    };

    // Create 4 quick links beside My Account
    const quickLinks = document.createElement("div");
quickLinks.id = "accountQuickLinks";

quickLinks.innerHTML = `
    <button onclick="showProfile()">👤 Profile</button>
    <button onclick="openWallet()">💰 Wallet</button>
    <button onclick="showOrders()">📦 My Orders</button>
    <button onclick="showDownloads()">💾 Downloads</button>
`;

const accountMenuButton = document.createElement("button");
accountMenuButton.id = "mobileAccountMenuButton";
accountMenuButton.textContent = "☰ Account";
accountMenuButton.onclick = function () {
    quickLinks.classList.toggle("mobile-menu-open");
};

loginButton.insertAdjacentElement("afterend", accountMenuButton);
accountMenuButton.insertAdjacentElement("afterend", quickLinks);
  } else {
    const registerButton = document.querySelector(".register-btn");

if (registerButton) {
  registerButton.style.removeProperty("display");
}
    loginButton.textContent = "Login";

    loginButton.onclick = function (e) {
      e.preventDefault();
      playLoginAnimation();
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
        <label>Full Name</label>
        <div id="profileUserName">Loading...</div>
      </div>

      <div class="profile-info">
        <label>Phone Number</label>
        <div id="profileUserPhone">Loading...</div>
      </div>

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

  const metadata = user.user_metadata || {};

  const firstName = metadata.first_name || metadata.firstName || metadata.firstname || "";
  const lastName = metadata.last_name || metadata.lastName || metadata.lastname || "";
  const fullName = metadata.full_name || metadata.name || `${firstName} ${lastName}`.trim();
  const phone = metadata.phone || metadata.phone_number || metadata.phoneNumber || "";

  panel.querySelector("#profileUserName").textContent = fullName || "Not provided";
  panel.querySelector("#profileUserPhone").textContent = phone || "Not provided";
  panel.querySelector("#profileUserEmail").textContent = user.email || "";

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
// =====================================
// ALVE SHOP WALLET
// =====================================

window.openWallet = async function () {
  const { data: userData, error: userError } =
    await supabaseClient.auth.getUser();

  if (userError || !userData.user) {
    alert("Please login first.");
    return;
  }

  const user = userData.user;

  // Remove previous wallet panel if exists
  document.getElementById("walletPanel")?.remove();

  const panel = document.createElement("div");
  panel.id = "walletPanel";

  panel.innerHTML = `
    <div class="wallet-overlay">
      <div class="wallet-box">

        <button class="wallet-close" onclick="closeWallet()">×</button>

        <div class="wallet-header">
          <div class="wallet-logo">💜 ALVE SHOP</div>
          <h2>My Wallet</h2>
          <p>Manage your wallet balance</p>
        </div>

        <div class="wallet-balance-card">
          <p>Available Balance</p>
          <h1 id="walletBalance">$0.00</h1>
          <span>USD</span>
        </div>

        <div class="wallet-actions">
          <button onclick="showWalletTopup()">＋ Top Up</button>
          <button onclick="loadWalletHistory()">↻ Refresh</button>
        </div>

        <div id="walletTopupSection" style="display:none;">
          <h3>Top Up Wallet</h3>

          <div class="wallet-amount-options">
            <button onclick="selectWalletAmount(10)">$10</button>
            <button onclick="selectWalletAmount(25)">$25</button>
            <button onclick="selectWalletAmount(50)">$50</button>
            <button onclick="selectWalletAmount(100)">$100</button>
          </div>

          <label>Custom Amount (USD)</label>

          <input
            id="walletCustomAmount"
            type="number"
            min="5"
            max="10000"
            step="0.01"
            placeholder="Enter amount"
          >

          <p class="wallet-note">
            Payment gateway is not connected yet.
            Your request will remain pending.
          </p>

          <button class="wallet-submit" onclick="submitWalletTopup()">
            Submit Top Up Request
          </button>
        </div>

        <div class="wallet-history">
          <h3>Transaction History</h3>
          <div id="walletHistory">
            Loading...
          </div>
        </div>

      </div>
    </div>
  `;

  document.body.appendChild(panel);

  await loadWalletBalance();
  await loadWalletHistory();
};


// =====================================
// CLOSE WALLET
// =====================================

window.closeWallet = function () {
  document.getElementById("walletPanel")?.remove();
};


// =====================================
// LOAD WALLET BALANCE
// =====================================

window.loadWalletBalance = async function () {
  const { data: userData } = await supabaseClient.auth.getUser();

  if (!userData.user) return;

  const { data: wallet, error } = await supabaseClient
    .from("wallets")
    .select("balance, currency")
    .eq("user_id", userData.user.id)
    .single();

  const balanceElement = document.getElementById("walletBalance");

  if (!balanceElement) return;

  if (error) {
    balanceElement.textContent = "Error";
    console.error("Wallet error:", error.message);
    return;
  }

  balanceElement.textContent =
    "$" + Number(wallet.balance).toFixed(2);
};


// =====================================
// SHOW TOPUP SECTION
// =====================================

window.showWalletTopup = function () {
  const section = document.getElementById("walletTopupSection");

  if (!section) return;

  section.style.display =
    section.style.display === "none" ? "block" : "none";
};


// =====================================
// SELECT TOPUP AMOUNT
// =====================================

window.selectWalletAmount = function (amount) {
  const input = document.getElementById("walletCustomAmount");

  if (input) {
    input.value = amount;
  }
};


// =====================================
// SUBMIT TOPUP REQUEST
// =====================================

window.submitWalletTopup = async function () {
  const amountInput = document.getElementById("walletCustomAmount");
  const amount = Number(amountInput?.value);

  if (!amount || amount < 5 || amount > 10000) {
    alert("Please enter an amount between $5 and $10,000.");
    return;
  }

  const { data: userData, error: userError } =
    await supabaseClient.auth.getUser();

  if (userError || !userData.user) {
    alert("Please login first.");
    return;
  }

  const { error } = await supabaseClient
    .from("wallet_topup_requests")
    .insert({
      user_id: userData.user.id,
      amount: amount,
      currency: "USD",
      status: "pending",
      payment_method: "Not selected",
      notes: "Payment gateway not connected"
    });

  if (error) {
    alert("Could not submit request: " + error.message);
    console.error(error);
    return;
  }

  alert(
    "Top Up request submitted!\n\n" +
    "Amount: $" + amount.toFixed(2) +
    "\nStatus: Pending\n\n" +
    "Your wallet will not be credited until payment is verified."
  );

  amountInput.value = "";

  await loadWalletHistory();
};


// =====================================
// WALLET HISTORY
// =====================================

window.loadWalletHistory = async function () {
  const historyElement = document.getElementById("walletHistory");

  if (!historyElement) return;

  const { data: userData } = await supabaseClient.auth.getUser();

  if (!userData.user) {
    historyElement.textContent = "Please login.";
    return;
  }

  const { data: requests, error } = await supabaseClient
    .from("wallet_topup_requests")
    .select("id, amount, status, created_at")
    .eq("user_id", userData.user.id)
    .order("created_at", { ascending: false });

  if (error) {
    historyElement.textContent = "Could not load history.";
    console.error(error);
    return;
  }

  if (!requests || requests.length === 0) {
    historyElement.innerHTML = `
      <div class="wallet-empty">
        <div style="font-size:35px;">📜</div>
        <p>No transactions yet</p>
      </div>
    `;
    return;
  }

  historyElement.innerHTML = requests.map(request => {
    const date = new Date(request.created_at).toLocaleDateString();

    return `
      <div class="wallet-history-item">
        <div>
          <strong>Wallet Top Up</strong>
          <small>${date}</small>
        </div>

        <div class="wallet-history-right">
          <strong>$${Number(request.amount).toFixed(2)}</strong>
          <span class="wallet-status ${request.status}">
            ${request.status.toUpperCase()}
          </span>
        </div>
      </div>
    `;
  }).join("");
};
