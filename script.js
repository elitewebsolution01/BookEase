// BookEase demo: booking form, saved appointments, mobile menu and interactions.
const prices = {
  "Classic haircut": 5000,
  "Beard trim": 3000,
  "Hair styling": 8000
};

const bookingForm = document.querySelector("#bookingForm");
const serviceSelect = document.querySelector("#serviceSelect");
const pricePreview = document.querySelector("#pricePreview");
const dateInput = document.querySelector("#dateInput");
const timeSlots = document.querySelector("#timeSlots");
const bookingsList = document.querySelector("#bookingsList");
const formMessage = document.querySelector("#formMessage");
const toast = document.querySelector("#toast");
let selectedTime = "";

// Set the earliest selectable date to today.
const today = new Date();
const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
  .toISOString().split("T")[0];
dateInput.min = localToday;

function formatNaira(amount) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0
  }).format(amount);
}

function getBookings() {
  // localStorage keeps demo bookings after the page is refreshed.
  return JSON.parse(localStorage.getItem("bookeaseBookings") || "[]");
}

function saveBookings(bookings) {
  localStorage.setItem("bookeaseBookings", JSON.stringify(bookings));
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2600);
}

serviceSelect.addEventListener("change", () => {
  const price = prices[serviceSelect.value];
  pricePreview.textContent = price ? formatNaira(price) : "Choose a service";
});

timeSlots.addEventListener("click", (event) => {
  const button = event.target.closest(".time-slot");
  if (!button) return;

  document.querySelectorAll(".time-slot").forEach(slot => slot.classList.remove("selected"));
  button.classList.add("selected");
  selectedTime = button.dataset.time;
});

document.querySelectorAll(".choose-service").forEach(button => {
  button.addEventListener("click", () => {
    serviceSelect.value = button.dataset.service;
    serviceSelect.dispatchEvent(new Event("change"));
    document.querySelector("#booking").scrollIntoView({ behavior: "smooth" });
    showToast(`${button.dataset.service} selected`);
  });
});

bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  formMessage.textContent = "";

  if (!selectedTime) {
    formMessage.textContent = "Please choose an available appointment time.";
    return;
  }

  const booking = {
    id: Date.now(),
    service: serviceSelect.value,
    staff: document.querySelector("#staffSelect").value,
    date: dateInput.value,
    time: selectedTime,
    name: document.querySelector("#nameInput").value.trim(),
    email: document.querySelector("#emailInput").value.trim(),
    note: document.querySelector("#noteInput").value.trim(),
    price: prices[serviceSelect.value]
  };

  const bookings = getBookings();
  bookings.push(booking);
  saveBookings(bookings);
  renderBookings();

  bookingForm.reset();
  selectedTime = "";
  document.querySelectorAll(".time-slot").forEach(slot => slot.classList.remove("selected"));
  pricePreview.textContent = "Choose a service";
  formMessage.textContent = "Your demo appointment has been saved on this device.";
  showToast("Appointment saved successfully!");
});

function renderBookings() {
  const bookings = getBookings().sort((a, b) =>
    new Date(`${a.date} ${a.time}`) - new Date(`${b.date} ${b.time}`)
  );

  if (!bookings.length) {
    bookingsList.innerHTML = `
      <div class="empty-bookings">
        <span>✳</span><h3>No bookings yet</h3>
        <p>Your upcoming appointments will show here after you book.</p>
        <a class="text-link" href="#booking">Make your first booking →</a>
      </div>`;
    return;
  }

  bookingsList.innerHTML = bookings.map(booking => {
    const readableDate = new Date(`${booking.date}T12:00:00`).toLocaleDateString(
      "en-NG", { day: "numeric", month: "short", year: "numeric" }
    );
    return `
      <article class="booking-item">
        <div>
          <h3>${escapeHTML(booking.service)} · ${formatNaira(booking.price)}</h3>
          <p>${escapeHTML(booking.name)} · with ${escapeHTML(booking.staff)} · ${escapeHTML(booking.email)}</p>
          <span class="booking-date">${readableDate} at ${escapeHTML(booking.time)}</span>
        </div>
        <button class="cancel-booking" data-cancel="${booking.id}">Cancel</button>
      </article>`;
  }).join("");
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[char]);
}

bookingsList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-cancel]");
  if (!button) return;
  const updated = getBookings().filter(booking => booking.id !== Number(button.dataset.cancel));
  saveBookings(updated);
  renderBookings();
  showToast("Booking cancelled.");
});

// Mobile navigation toggle.
const menuToggle = document.querySelector("#menuToggle");
const mainNav = document.querySelector("#mainNav");
menuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.textContent = isOpen ? "×" : "☰";
});
mainNav.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.textContent = "☰";
  });
});

document.querySelector("#year").textContent = new Date().getFullYear();
renderBookings();
