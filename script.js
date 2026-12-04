$(document).ready(function () {
  // ==================== INTERACTIVE PLATE PARALLAX ====================
  // Adds depth movement when moving the cursor or scrolling over the tabletop
  $(window).on("mousemove", function (e) {
    const centerX = $(window).width() / 2;
    const centerY = $(window).height() / 2;
    const offsetX = e.clientX - centerX;
    const offsetY = e.clientY - centerY;

    $(".plate-layer").each(function () {
      const depth = parseFloat($(this).data("depth")) || 0.03;
      const moveX = -(offsetX * depth).toFixed(1);
      const moveY = -(offsetY * depth).toFixed(1);
      $(this).css("margin-top", `${moveY}px`);
      $(this).css("margin-left", `${moveX}px`);
    });
  });

  $(window).on("scroll", function () {
    const scrollTop = $(this).scrollTop();
    $(".plate-layer").each(function (idx) {
      const speed = (idx % 2 === 0 ? 1 : -1) * 0.06;
      $(this).css("top", `calc(${$(this).data("baseTop") || ""} + ${scrollTop * speed}px)`);
    });
  });

  // ==================== INITIAL SEED DATA ====================
  const defaultMenu = [
    {
      id: 1,
      name: "45-Day Dry-Aged Ribeye",
      category: "Mains",
      price: 68,
      featured: true,
      image: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=700&q=80",
      desc: "16oz prime bone-in ribeye seared over white oak embers, smoked bone marrow jus, roasted garlic."
    },
    {
      id: 2,
      name: "Hokkaido Sea Scallops",
      category: "Starters",
      price: 29,
      featured: true,
      image: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=700&q=80",
      desc: "Pan-seared diver scallops, saffron & fennel velouté, crispy pancetta, micro-basil."
    },
    {
      id: 3,
      name: "Valrhona Dark Chocolate Tart",
      category: "Desserts",
      price: 18,
      featured: true,
      image: "https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=700&q=80",
      desc: "70% Guanaja dark ganache, salted hazelnut praline, espresso mascarpone, 24k gold leaf."
    },
    {
      id: 4,
      name: "Hearth-Charred Spanish Octopus",
      category: "Starters",
      price: 26,
      featured: false,
      image: "",
      desc: "Braised & blistered over applewood, black garlic aioli, fingerling potatoes, smoked paprika oil."
    },
    {
      id: 5,
      name: "Wild Mushroom & Black Truffle Risotto",
      category: "Mains",
      price: 42,
      featured: false,
      image: "",
      desc: "Aged Acquerello carnaroli rice, foraged chanterelles, shaved Périgord truffle, 36-month Parmigiano."
    },
    {
      id: 6,
      name: "Smoked Oak Old Fashioned",
      category: "Drinks",
      price: 21,
      featured: false,
      image: "",
      desc: "Small-batch Kentucky bourbon, demerara syrup, Angostura bitters, tableside charred oak smoke."
    }
  ];

  const defaultReservations = [
    {
      id: 101,
      name: "Marcus Sterling",
      email: "m.sterling@finance.io",
      phone: "+1 (212) 555-0148",
      guests: "4 Guests",
      date: "2026-11-15",
      time: "7:30 PM",
      notes: "Corner booth near the hearth please.",
      status: "Confirmed"
    },
    {
      id: 102,
      name: "Clara Lin",
      email: "clara.lin@studio.com",
      phone: "+1 (917) 555-0192",
      guests: "2 Guests",
      date: "2026-11-16",
      time: "8:30 PM",
      notes: "Celebrating our 5th anniversary.",
      status: "Pending"
    }
  ];

  let menuItems = JSON.parse(localStorage.getItem("aurelia_menu")) || defaultMenu;
  let reservations = JSON.parse(localStorage.getItem("aurelia_reservations")) || defaultReservations;
  let isAdminLoggedIn = sessionStorage.getItem("aurelia_admin") === "true";

  function saveState() {
    localStorage.setItem("aurelia_menu", JSON.stringify(menuItems));
    localStorage.setItem("aurelia_reservations", JSON.stringify(reservations));
  }

  const todayStr = new Date().toISOString().split("T")[0];
  $("#resDate").val(todayStr).attr("min", todayStr);

  // ==================== SPA NAVIGATION ====================
  function navigateTo(pageId) {
    $(".page-view").removeClass("active");
    $(`#page-${pageId}`).addClass("active");

    $(".nav-link").removeClass("active");
    $(`.nav-link[data-page="${pageId}"]`).addClass("active");

    $("#mainNav").removeClass("open");
    window.scrollTo({ top: 0, behavior: "smooth" });

    if (pageId === "admin") {
      updateAdminView();
    }
  }

  $(".nav-link").on("click", function (e) {
    e.preventDefault();
    navigateTo($(this).data("page"));
  });

  $(".nav-trigger").on("click", function () {
    navigateTo($(this).data("target"));
  });

  $("#mobileMenuBtn").on("click", function () {
    $("#mainNav").toggleClass("open");
  });

  // ==================== RENDER MENU & FEATURED ====================
  function renderFeaturedDishes() {
    const featured = menuItems.filter((item) => item.featured).slice(0, 3);
    const $grid = $("#featuredDishesGrid").empty();

    featured.forEach((dish) => {
      const imgUrl =
        dish.image ||
        "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=700&q=80";
      $grid.append(`
        <article class="dish-card">
          <img src="${imgUrl}" alt="${dish.name}" />
          <div class="dish-card-body">
            <div class="dish-card-top">
              <h3>${dish.name}</h3>
              <span class="dish-price">$${Number(dish.price).toFixed(2)}</span>
            </div>
            <p>${dish.desc}</p>
          </div>
        </article>
      `);
    });
  }

  function renderMenu(category = "all") {
    const filtered =
      category === "all"
        ? menuItems
        : menuItems.filter((item) => item.category === category);

    const $container = $("#menuItemsContainer").empty();
    filtered.forEach((item) => {
      $container.append(`
        <div class="menu-item-box">
          <div>
            <span class="menu-badge">${item.category}</span>
            <div class="menu-item-header">
              <h4>${item.name}</h4>
              <span class="dish-price">$${Number(item.price).toFixed(2)}</span>
            </div>
            <p>${item.desc}</p>
          </div>
        </div>
      `);
    });
  }

  $(".filter-btn").on("click", function () {
    $(".filter-btn").removeClass("active");
    $(this).addClass("active");
    renderMenu($(this).data("category"));
  });

  // ==================== GALLERY LIGHTBOX ====================
  $(".gallery-item").on("click", function () {
    const src = $(this).find("img").attr("src");
    const caption = $(this).data("caption");
    $("#modalImage").attr("src", src);
    $("#modalCaption").text(caption);
    $("#galleryModal").removeClass("hidden");
  });

  $("#closeModalBtn, #galleryModal").on("click", function (e) {
    if (e.target === this) {
      $("#galleryModal").addClass("hidden");
    }
  });

  // ==================== RESERVATIONS & CONTACT FORMS ====================

  // Assign an available table number for the selected date and seating time.
  // Cancelled reservations do not hold a table.
  function getAvailableTableNumber(date, time) {
    const occupiedTables = reservations
      .filter((reservation) =>
        reservation.date === date &&
        reservation.time === time &&
        reservation.status !== "Cancelled" &&
        reservation.tableNumber
      )
      .map((reservation) => Number(reservation.tableNumber));

    for (let tableNumber = 1; tableNumber <= 20; tableNumber += 1) {
      if (!occupiedTables.includes(tableNumber)) return tableNumber;
    }
    return null;
  }

  // Display a printable confirmation receipt after a reservation is submitted.
  function showReservationReceipt(booking) {
    const bookingDate = new Date(`${booking.date}T00:00:00`);
    const createdDate = new Date(booking.id);

    $("#receiptBookingId").text(`HAK-${String(booking.id).slice(-8)}`);
    $("#receiptName").text(booking.name);
    $("#receiptEmail").text(booking.email);
    $("#receiptPhone").text(booking.phone);
    $("#receiptDate").text(bookingDate.toLocaleDateString("en-US", {
      year: "numeric", month: "long", day: "numeric"
    }));
    $("#receiptTime").text(booking.time);
    $("#receiptGuests").text(booking.guests);
    $("#receiptTable").text(`Table ${booking.tableNumber}`);
    $("#receiptNotes").text(booking.notes);
    $("#receiptCreated").text(createdDate.toLocaleString("en-US", {
      year: "numeric", month: "long", day: "numeric",
      hour: "numeric", minute: "2-digit"
    }));

    $("#receiptModal").removeClass("hidden");
  }

  $("#reservationForm").on("submit", function (e) {
    e.preventDefault();

    const selectedDate = $("#resDate").val();
    const selectedTime = $("#resTime").val();
    const assignedTable = getAvailableTableNumber(selectedDate, selectedTime);

    if (!assignedTable) {
      alert("All tables are reserved for this date and seating time. Please choose another time.");
      return;
    }

    const newBooking = {
      id: Date.now(),
      tableNumber: assignedTable,
      name: $("#resName").val().trim(),
      email: $("#resEmail").val().trim(),
      phone: $("#resPhone").val().trim(),
      guests: $("#resGuests").val(),
      date: $("#resDate").val(),
      time: $("#resTime").val(),
      notes: $("#resNotes").val().trim() || "No special requests",
      status: "Confirmed"
    };

    reservations.unshift(newBooking);
    saveState();

    this.reset();
    $("#resDate").val(todayStr);

    showReservationReceipt(newBooking);
  });

  // Receipt controls.
  $("#printReceiptBtn").on("click", function () {
    window.print();
  });

  $("#closeReceiptBtn, #doneReceiptBtn").on("click", function () {
    $("#receiptModal").addClass("hidden");
  });

  $("#receiptModal").on("click", function (e) {
    if (e.target === this) {
      $("#receiptModal").addClass("hidden");
    }
  });

  $("#contactForm").on("submit", function (e) {
    e.preventDefault();
    this.reset();
    $("#contactSuccessBanner").removeClass("hidden");
    setTimeout(() => $("#contactSuccessBanner").addClass("hidden"), 5000);
  });

  // ==================== ADMIN AUTH & DASHBOARD ====================
  function updateAdminView() {
    if (isAdminLoggedIn) {
      $("#adminLoginCard").addClass("hidden");
      $("#adminDashboardPanel").removeClass("hidden");
      $("#navAdminBtn").text("Admin");
      renderAdminDashboard();
    } else {
      $("#adminLoginCard").removeClass("hidden");
      $("#adminDashboardPanel").addClass("hidden");
      $("#navAdminBtn").text("Admin Login");
    }
  }

  $("#adminLoginForm").on("submit", function (e) {
    e.preventDefault();
    const email = $("#adminEmail").val().trim();
    const pass = $("#adminPassword").val().trim();

    if (email === "admin@restaurant.com" && pass === "admin123") {
      isAdminLoggedIn = true;
      sessionStorage.setItem("aurelia_admin", "true");
      $("#loginErrorMsg").addClass("hidden");
      updateAdminView();
    } else {
      $("#loginErrorMsg").removeClass("hidden");
    }
  });

  $("#adminLogoutBtn").on("click", function () {
    isAdminLoggedIn = false;
    sessionStorage.removeItem("aurelia_admin");
    updateAdminView();
  });

  $(".admin-tab-btn").on("click", function () {
    $(".admin-tab-btn").removeClass("active");
    $(this).addClass("active");
    $(".admin-tab-content").addClass("hidden");
    $(`#${$(this).data("tab")}`).removeClass("hidden");
  });

  function renderAdminDashboard() {
    $("#kpiTotalRes").text(reservations.length);
    $("#kpiConfirmedRes").text(reservations.filter((r) => r.status === "Confirmed").length);
    $("#kpiPendingRes").text(reservations.filter((r) => r.status === "Pending").length);
    $("#kpiMenuCount").text(menuItems.length);

    const $resBody = $("#adminReservationsBody").empty();
    reservations.forEach((res) => {
      $resBody.append(`
        <tr>
          <td>
            <strong>${res.name}</strong><br>
            <small style="color:#c2b6a3">${res.email} • ${res.phone}</small>
          </td>
          <td>${res.date}<br><small>${res.time}</small></td>
          <td>${res.guests}</td>
          <td>${res.tableNumber ? `Table ${res.tableNumber}` : "Not assigned"}</td>
          <td>${res.notes}</td>
          <td><span class="status-pill status-${res.status}">${res.status}</span></td>
          <td>
            <div class="action-btn-group">
              <button class="tbl-btn confirm" data-id="${res.id}" data-action="Confirmed">Confirm</button>
              <button class="tbl-btn cancel" data-id="${res.id}" data-action="Cancelled">Cancel</button>
              <button class="tbl-btn delete" data-id="${res.id}" data-action="Delete">Delete</button>
            </div>
          </td>
        </tr>
      `);
    });

    const $menuBody = $("#adminMenuBody").empty();
    menuItems.forEach((item) => {
      $menuBody.append(`
        <tr>
          <td><strong>${item.name}</strong></td>
          <td>${item.category}</td>
          <td style="color:#d49b35;font-weight:600;">$${Number(item.price).toFixed(2)}</td>
          <td>${item.desc}</td>
          <td>
            <button class="tbl-btn delete delete-dish-btn" data-id="${item.id}">Remove</button>
          </td>
        </tr>
      `);
    });
  }

  $(document).on("click", ".tbl-btn[data-action]", function () {
    const id = Number($(this).data("id"));
    const action = $(this).data("action");

    if (action === "Delete") {
      reservations = reservations.filter((r) => r.id !== id);
    } else {
      const target = reservations.find((r) => r.id === id);
      if (target) target.status = action;
    }

    saveState();
    renderAdminDashboard();
  });

  $("#addDishForm").on("submit", function (e) {
    e.preventDefault();
    const newDish = {
      id: Date.now(),
      name: $("#newDishName").val().trim(),
      category: $("#newDishCategory").val(),
      price: parseFloat($("#newDishPrice").val()),
      featured: false,
      image: "",
      desc: $("#newDishDesc").val().trim()
    };

    menuItems.unshift(newDish);
    saveState();
    this.reset();
    renderMenu($(".filter-btn.active").data("category"));
    renderFeaturedDishes();
    renderAdminDashboard();
  });

  $(document).on("click", ".delete-dish-btn", function () {
    const id = Number($(this).data("id"));
    menuItems = menuItems.filter((item) => item.id !== id);
    saveState();
    renderMenu($(".filter-btn.active").data("category"));
    renderFeaturedDishes();
    renderAdminDashboard();
  });

  // ==================== INITIAL RENDER ====================
  renderFeaturedDishes();
  renderMenu("all");
  updateAdminView();
});