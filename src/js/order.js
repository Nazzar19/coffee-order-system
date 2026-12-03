
/* ===========================================
   VOLT3RA COFFEE - MULTI MENU SHOPPING CART
=========================================== */

import Swal from "sweetalert2";

const ADMIN_WA = "6285746185257";

const cartItems = document.getElementById("cartItems");
const totalPrice = document.getElementById("totalPrice");
const orderForm = document.getElementById("orderForm");

let cart = [];

// ===========================================
// FORMAT RUPIAH
// ===========================================

function formatRupiah(number) {
    return "Rp" + number.toLocaleString("id-ID");
}

// ===========================================
// ESCAPE HTML
// ===========================================

function escapeHTML(text) {
    return String(text).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// ===========================================
// TOTAL KERANJANG
// ===========================================

function calculateTotal() {
    return cart.reduce((total, item) => {
        return total + (item.price * item.qty);
    }, 0);
}

function calculateItems() {
    return cart.reduce((total, item) => {
        return total + item.qty;
    }, 0);
}

// ===========================================
// RENDER KERANJANG
// ===========================================

function renderCart() {

    if (cart.length === 0) {

        cartItems.innerHTML = `
            <div class="cart-empty">
                <i class="bi bi-cart3 fs-2"></i>
                <p class="mb-0 mt-2">
                    Belum ada menu dipilih.
                </p>
            </div>
        `;

    } else {

        cartItems.innerHTML = cart.map(item => `

            <div class="cart-item">

                <div class="cart-item-info">

                    <h6>${escapeHTML(item.name)}</h6>

                    <small>
                        ${formatRupiah(item.price)} / cup
                    </small>

                    <div class="cart-subtotal">
                        ${formatRupiah(item.price * item.qty)}
                    </div>

                </div>

                <div class="cart-item-controls">

                    <button
                        type="button"
                        class="cart-qty-btn"
                        data-action="minus"
                        data-id="${item.id}">
                        −
                    </button>

                    <span class="cart-qty">
                        ${item.qty}
                    </span>

                    <button
                        type="button"
                        class="cart-qty-btn"
                        data-action="plus"
                        data-id="${item.id}">
                        +
                    </button>

                    <button
                        type="button"
                        class="cart-remove"
                        data-action="remove"
                        data-id="${item.id}">
                        <i class="bi bi-trash3"></i>
                    </button>

                </div>

            </div>

        `).join("");

    }

    totalPrice.textContent =
        formatRupiah(calculateTotal());

    updateCartBadge();
}

// ===========================================
// BADGE JUMLAH KERANJANG
// ===========================================

function updateCartBadge() {

    const badge = document.getElementById("cartCount");

    if (badge) {
        badge.textContent = calculateItems();
    }

}

// ===========================================
// TAMBAH MENU
// ===========================================

document.querySelectorAll(".cart-btn").forEach(button => {

    button.addEventListener("click", () => {

        const menuItem = button.closest(".menu-item");

        if (!menuItem) return;

        const name =
            menuItem.querySelector("h5")?.textContent.trim();

        const priceText =
            menuItem.querySelector("span")?.textContent || "";

        const price =
            Number(priceText.replace(/\D/g, ""));

        if (!name || !price) {

            Swal.fire({
                icon: "error",
                title: "Menu tidak valid",
                text: "Nama atau harga menu tidak ditemukan."
            });

            return;
        }

        const existingItem = cart.find(
            item => item.name === name
        );

        if (existingItem) {

            existingItem.qty++;

        } else {

            cart.push({
                id: Date.now() + Math.random(),
                name,
                price,
                qty: 1
            });

        }

        renderCart();

        Swal.fire({
            toast: true,
            position: "top",
            icon: "success",
            title: name + " ditambahkan",
            showConfirmButton: false,
            timer: 1200
        });

    });

});

// ===========================================
// KONTROL JUMLAH DAN HAPUS MENU
// ===========================================

cartItems.addEventListener("click", event => {

    const button = event.target.closest("[data-action]");

    if (!button) return;

    const id = Number(button.dataset.id);

    const action = button.dataset.action;

    const item = cart.find(item => item.id === id);

    if (!item) return;

    if (action === "plus") {

        item.qty++;

    }

    if (action === "minus") {

        item.qty--;

        if (item.qty <= 0) {
            cart = cart.filter(item => item.id !== id);
        }

    }

    if (action === "remove") {

        cart = cart.filter(item => item.id !== id);

    }

    renderCart();

});

// ===========================================
// PAYMENT ACTIVE
// ===========================================

const paymentCards =
    document.querySelectorAll(".payment-card");

const paymentInputs =
    document.querySelectorAll("input[name='payment']");

paymentInputs.forEach(input => {

    input.addEventListener("change", () => {

        paymentCards.forEach(card =>
            card.classList.remove("active")
        );

        input.closest(".payment-card")
            ?.classList.add("active");

    });

});

if (paymentInputs.length > 0) {

    paymentCards[0]?.classList.add("active");

}

// ===========================================
// DETAIL PESANAN
// ===========================================

function createOrderMessage(data) {

    const menuDetails = cart.map((item, index) => {

        return `${index + 1}. ${item.name}
   ${item.qty} x ${formatRupiah(item.price)}
   Subtotal: ${formatRupiah(item.price * item.qty)}`;

    }).join("\n\n");

    return `
*PESANAN BARU VOLT3RA COFFEE*

Nama: ${data.nama}
WhatsApp: ${data.phone}

*DETAIL MENU*
${menuDetails}

--------------------------
Total item: ${calculateItems()} cup
*TOTAL: ${formatRupiah(calculateTotal())}*
--------------------------

Lokasi: ${data.lokasi}
Pembayaran: ${data.payment}
Catatan: ${data.catatan}

Terima kasih telah memesan di VOLT3RA COFFEE!
    `.trim();

}

// ===========================================
// KIRIM KE WHATSAPP ADMIN
// ===========================================

function sendToWhatsApp(message) {

    const url =
        `https://wa.me/${ADMIN_WA}?text=${encodeURIComponent(message)}`;

    window.location.href = url;

}

// ===========================================
// FORM PEMESANAN
// ===========================================

orderForm.addEventListener("submit", async event => {

    event.preventDefault();

    const nama =
        document.getElementById("customerName").value.trim();

    const phone =
        document.getElementById("customerPhone").value.trim();

    const lokasi =
        document.getElementById("location").value.trim();

    const catatan =
        document.getElementById("note").value.trim() || "-";

    const payment =
        document.querySelector(
            "input[name='payment']:checked"
        )?.value;

    if (!nama || !phone || !lokasi) {

        Swal.fire({
            icon: "warning",
            title: "Data belum lengkap",
            text: "Mohon lengkapi seluruh data pemesanan."
        });

        return;

    }

    if (cart.length === 0) {

        Swal.fire({
            icon: "warning",
            title: "Keranjang masih kosong",
            text: "Silakan pilih minimal satu menu."
        });

        return;

    }

    const data = {
        nama,
        phone,
        lokasi,
        catatan,
        payment
    };

    const menuSummary = cart.map(item => `
        <div style="
            display:flex;
            justify-content:space-between;
            margin-bottom:8px;
            text-align:left;
        ">
            <span>
                ${escapeHTML(item.name)}
                x ${item.qty}
            </span>

            <b>
                ${formatRupiah(item.price * item.qty)}
            </b>
        </div>
    `).join("");

    // KONFIRMASI PESANAN

    const result = await Swal.fire({

        title: "Konfirmasi Pesanan",

        html: `
            <div style="text-align:left;font-size:14px">

                <p>
                    <b>Nama:</b> ${escapeHTML(nama)}
                </p>

                <p>
                    <b>WhatsApp:</b> ${escapeHTML(phone)}
                </p>

                <hr>

                <b>Daftar Menu:</b>

                <div style="margin-top:12px">
                    ${menuSummary}
                </div>

                <hr>

                <p>
                    <b>Lokasi:</b> ${escapeHTML(lokasi)}
                </p>

                <p>
                    <b>Pembayaran:</b> ${escapeHTML(payment)}
                </p>

                <p>
                    <b>Catatan:</b> ${escapeHTML(catatan)}
                </p>

                <hr>

                <h4 style="color:#6F4E37">
                    Total: ${formatRupiah(calculateTotal())}
                </h4>

            </div>
        `,

        icon: "question",

        showCancelButton: true,

        confirmButtonText: "Konfirmasi",

        cancelButtonText: "Periksa Lagi",

        confirmButtonColor: "#6F4E37"

    });

    if (!result.isConfirmed) return;

    const message = createOrderMessage(data);

    // PEMBAYARAN CASH

    if (payment === "Cash") {

        const confirmCash = await Swal.fire({

            icon: "success",

            title: "Pesanan Siap Dikirim",

            text: "Lanjutkan ke WhatsApp untuk mengirim pesanan ke admin.",

            showCancelButton: true,

            confirmButtonText: "Kirim ke WhatsApp",

            cancelButtonText: "Batal",

            confirmButtonColor: "#6F4E37"

        });

        if (confirmCash.isConfirmed) {
            sendToWhatsApp(message);
        }

        return;

    }

    
    // PEMBAYARAN QRIS

    if (payment === "QRIS") {

        const qrisUrl =
            "https://raw.githubusercontent.com/Nazzar19/coffee-order-system/main/payment-qris.jpeg";

        const qris = await Swal.fire({

            title: "Pembayaran QRIS",

            html: `
                <div class="qris-payment">

                    <p>Silakan scan QRIS berikut untuk melakukan pembayaran.</p>

                    <img
                        src="${qrisUrl}"
                        alt="QRIS VOLT3RA COFFEE"
                        style="
                            width: 100%;
                            max-width: 280px;
                            border-radius: 12px;
                            display: block;
                            margin: 15px auto;
                        "
                    >

                    <button
                        type="button"
                        id="downloadQrisBtn"
                        class="btn btn-success mt-2"
                    >
                        <i class="bi bi-download"></i>
                        Unduh QRIS
                    </button>

                </div>
            `,

            showCancelButton: true,
            confirmButtonText: "Sudah Bayar",
            cancelButtonText: "Batal",
            confirmButtonColor: "#6F4E37",

            didOpen: () => {

                const downloadBtn =
                    document.getElementById("downloadQrisBtn");

                downloadBtn.addEventListener("click", async () => {

                    try {

                        downloadBtn.disabled = true;
                        downloadBtn.innerHTML = "Mengunduh...";

                        const response = await fetch(qrisUrl);

                        if (!response.ok) {
                            throw new Error("Gagal mengambil QRIS");
                        }

                        const blob = await response.blob();

                        const blobUrl =
                            URL.createObjectURL(blob);

                        const link = document.createElement("a");

                        link.href = blobUrl;
                        link.download = "QRIS-VOLT3RA-COFFEE.jpeg";

                        document.body.appendChild(link);
                        link.click();
                        link.remove();

                        setTimeout(() => {
                            URL.revokeObjectURL(blobUrl);
                        }, 1000);

                        downloadBtn.innerHTML =
                            '<i class="bi bi-check-circle"></i> QRIS Terunduh';

                    } catch (error) {

                        console.error(error);

                        downloadBtn.disabled = false;
                        downloadBtn.innerHTML =
                            '<i class="bi bi-download"></i> Coba Lagi';

                        Swal.showValidationMessage(
                            "Gagal mengunduh QRIS. Periksa koneksi internet."
                        );

                    }

                });

            }

        });

        if (qris.isConfirmed) {

            const confirmPayment = await Swal.fire({

                icon: "info",
                title: "Konfirmasi Pembayaran",

                text: "Kirim pesanan dan bukti pembayaran ke WhatsApp admin untuk verifikasi.",

                showCancelButton: true,
                confirmButtonText: "Kirim ke WhatsApp",
                cancelButtonText: "Nanti",
                confirmButtonColor: "#6F4E37"

            });

            if (confirmPayment.isConfirmed) {

                sendToWhatsApp(
                    message +
                    "\n\nSaya telah melakukan pembayaran QRIS. Bukti pembayaran akan saya kirimkan."
                );

            }

        }

    }


});

// ===========================================
// INITIALIZATION
// ===========================================

renderCart();
