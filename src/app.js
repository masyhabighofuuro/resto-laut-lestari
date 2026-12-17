const formatPrice = (price) =>
  `Rp ${new Intl.NumberFormat("id-ID").format(price)},-`;

const MENU_DESCRIPTION =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi.";

const menuItem = (id, name, price, img) => ({
  id,
  name,
  price,
  img,
  imgDir: "img/menu",
  description: MENU_DESCRIPTION,
});

document.addEventListener("alpine:init", () => {
  Alpine.data("menuBundling", () => ({
    items: [
      {
        id: 1,
        name: "Paket Hemat Duo",
        img: "paket-hemat-duo.webp",
        price: 57000,
        originalPrice: 63000,
        fullStars: 5,
        partialStar: null,
        description:
          "Paket Hemat Duo cocok untuk menikmati sajian laut bersama pasangan atau sahabat. Porsinya pas untuk makan siang santai, makan malam, maupun akhir pekan. Perpaduan rasa gurih dan harga bundling yang hemat menjadikannya pilihan praktis. Sajikan selagi hangat untuk melengkapi momen makan berdua yang sederhana, nyaman, dan berkesan.",
      },
      {
        id: 2,
        name: "Paket Bakar Madu",
        img: "paket-bakar-madu.webp",
        price: 76000,
        originalPrice: 85000,
        fullStars: 4,
        partialStar: "star-8",
        description:
          "Paket Bakar Madu menghadirkan sajian laut dengan perpaduan rasa manis gurih serta aroma bakaran menggoda. Nikmati bersama nasi hangat untuk santapan yang lebih memuaskan. Cocok disajikan saat berkumpul dengan keluarga atau teman, maupun untuk merayakan momen spesial. Pilihan bundling ini praktis bagi pencinta hidangan bakar yang lezat.",
      },
      {
        id: 3,
        name: "Paket Pepes Nusantara",
        img: "paket-pepes-nusantara.webp",
        price: 69000,
        originalPrice: 77000,
        fullStars: 4,
        partialStar: "star-5",
        description:
          "Paket Pepes Nusantara mengangkat cita rasa rempah khas masakan tradisional Indonesia. Pepes beraroma harum ini menghadirkan suasana rumahan yang hangat di meja makan. Nikmati bersama nasi hangat saat makan siang atau malam. Paket bundling ini cocok untuk berbagi hidangan bersama keluarga dan sahabat dalam suasana santai dan akrab.",
      },
      {
        id: 4,
        name: "Paket Sop Ikan Hangat",
        img: "paket-sop-ikan-hangat.webp",
        price: 66000,
        originalPrice: 73000,
        fullStars: 4,
        partialStar: "star-6",
        description:
          "Paket Sop Ikan Hangat menawarkan sajian berkuah dengan aroma lembut dan rasa gurih menyegarkan. Nikmati ikan dan kuahnya selagi hangat untuk santapan yang nyaman, terutama saat berkumpul bersama keluarga. Praktis untuk makan siang atau malam, paket ini melengkapi meja makan dengan hidangan sederhana yang terasa akrab dan menenangkan.",
      },
      {
        id: 5,
        name: "Paket Goreng Sharing",
        img: "paket-goreng-sharing.webp",
        price: 128000,
        originalPrice: 142000,
        fullStars: 4,
        partialStar: "star-4",
        description:
          "Paket Goreng Sharing menghadirkan sajian laut goreng dengan tekstur renyah dan rasa gurih yang menggugah selera. Porsinya cocok untuk berbagi, sehingga semua dapat mencicipi hidangan sambil bertukar cerita. Pas untuk makan bersama keluarga atau teman, terutama saat akhir pekan. Nikmati selagi hangat agar kerenyahannya tetap terasa.",
      },
      {
        id: 6,
        name: "Paket Premium Kepiting",
        img: "paket-premium-kepiting.webp",
        price: 166000,
        originalPrice: 184000,
        fullStars: 4,
        partialStar: "star-7",
        description:
          "Paket Premium Kepiting menjadikan kepiting sebagai sajian utama untuk pengalaman bersantap istimewa. Cocok bagi pencinta hidangan laut yang ingin merayakan momen spesial bersama keluarga, pasangan, atau sahabat. Sajikan di tengah meja agar semua dapat berbagi. Paket ini pas untuk jamuan akhir pekan atau perayaan kecil, serta nikmat disantap bersama hidangan pendamping favorit.",
      },
    ],
    formatPrice(price) {
      return formatPrice(price);
    },
  }));

  Alpine.data("menuKatalog", () => ({
    sections: [
      {
        id: "makanan",
        title: "Menu Makanan",
        intro:
          "Nikmati hidangan laut segar, diracik dengan beragam bumbu untuk kuliner lezat dan pengalaman yang berkesan.",
        items: [
          menuItem(101, "Udang Bakar Madu", 40000, "udang-bakar-madu.jpg"),
          menuItem(102, "Cakalang Bakar", 55000, "cakalang-bakar.jpg"),
          menuItem(103, "Cumi Goreng Tepung", 30000, "cumi-goreng-tepung.jpg"),
          menuItem(104, "Kepiting Asam Manis", 70000, "kepiting-asam-manis.jpg"),
          menuItem(105, "Kerang Saus Padang", 32000, "kerang-asam-manis.jpg"),
          menuItem(106, "Cumi Hitam", 35000, "cumi-hitam.jpg"),
          menuItem(107, "Gurame Asam Manis", 45000, "gurame-asam-manis.jpg"),
          menuItem(108, "Pepes Ikan", 32000, "pepes-ikan.jpeg"),
          menuItem(109, "Sop Ikan Kuah Kuning", 42000, "pindang-ikan.jpg"),
          menuItem(110, "Udang Goreng Mentega", 40000, "udang-goreng-mentega.jpg"),
        ],
      },
      {
        id: "karbo-sambal",
        title: "Menu Karbo & Sambal",
        intro:
          "Lengkapi hidangan laut dengan pilihan karbohidrat seperti nasi putih dan kentang goreng, serta aneka sambal pelengkap.",
        items: [
          menuItem(201, "Nasi Putih", 8000, "nasi-putih.jpg"),
          menuItem(202, "Kentang Goreng", 15000, "kentang-goreng.jpg"),
          menuItem(203, "Sambal Kecap", 5000, "sambal-kecap.jpg"),
          menuItem(204, "Sambal Dabu-dabu", 11000, "Sambal-Dabu-Dabu.jpg"),
        ],
      },
      {
        id: "minuman",
        title: "Menu Minuman",
        intro:
          "Nikmati minuman segar, mulai dari air mineral hingga es jeruk, sebagai pelengkap hidangan laut yang lezat.",
        items: [
          menuItem(301, "Air Mineral", 5000, "air-mineral.jpg"),
          menuItem(302, "Es Jeruk", 9000, "es-jeruk.jpg"),
          menuItem(303, "Es Kelapa Muda", 12000, "es-kelapa-muda.jpg"),
          menuItem(304, "Es Teh", 6000, "es-teh.jpg"),
          menuItem(305, "Teh Hangat", 5000, "teh-hangat.jpg"),
        ],
      },
    ],
    formatPrice(price) {
      return formatPrice(price);
    },
  }));

  Alpine.store("cart", {
    items: [],
    totalHarga: 0,
    qty: 0,
    formatPrice(price) {
      return formatPrice(price);
    },
    add(newItem) {
      // cek apakah ada barang yang sama pada cart
      const cartItem = this.items.find((item) => item.id === newItem.id);
      // kalau belum ada / cart masih kosong
      if (!cartItem) {
        this.items.push({
          ...newItem,
          qty: 1,
          totalHarga: newItem.price,
        });
        this.qty++;
        this.totalHarga += newItem.price;
      } else {
        // jika barang sudah ada, cek apakah barang sama atau beda dengan ada yang di cart
        this.items = this.items.map((item) => {
          // jika barang berbeda
          if (item.id != newItem.id) {
            return item;
          } else {
            // jika barang sama /sudah ada, tambah qty dan totalnya
            item.qty++;
            item.totalHarga = item.price * item.qty;
            this.qty++;
            this.totalHarga += item.price;
            return item;
          }
        });
      }
    },
    remove(id) {
      // Cari item berdasarkan ID; jika tidak ada, keranjang tidak perlu diubah.
      const cartItem = this.items.find((item) => item.id === id);
      if (!cartItem) {
        return;
      }

      // Kurangi jumlah dan total harga setiap kali satu item dihapus.
      this.qty--;
      this.totalHarga -= cartItem.price;

      // Hapus item dari daftar jika jumlahnya tinggal satu.
      if (cartItem.qty === 1) {
        this.items = this.items.filter((item) => item.id !== id);
        return;
      }

      // Jika jumlahnya lebih dari satu, perbarui jumlah dan subtotal item.
      cartItem.qty--;
      cartItem.totalHarga = cartItem.price * cartItem.qty;
    },
  });

  Alpine.store("menuDetail", {
    item: null,
    get imageUrl() {
      return this.item ? `${this.item.imgDir}/${this.item.img}` : "";
    },
    open(item) {
      this.item = item;
      const modalEl = document.getElementById("menu-detail-modal");
      bootstrap.Modal.getOrCreateInstance(modalEl).show();
    },
    close() {
      const modalEl = document.getElementById("menu-detail-modal");
      bootstrap.Modal.getOrCreateInstance(modalEl).hide();
    },
    addToCart() {
      if (!this.item) return;
      Alpine.store("cart").add(this.item);
      this.close();
    },
  });

  Alpine.store("bundleDetail", {
    item: null,
    get imageUrl() {
      return this.item ? `img/bundling-image/${this.item.img}` : "";
    },
    open(item) {
      this.item = item;
      const modalEl = document.getElementById("bundle-detail-modal");
      bootstrap.Modal.getOrCreateInstance(modalEl).show();
    },
    close() {
      const modalEl = document.getElementById("bundle-detail-modal");
      bootstrap.Modal.getOrCreateInstance(modalEl).hide();
    },
    addToCart() {
      if (!this.item) return;
      Alpine.store("cart").add(this.item);
      this.close();
    },
  });
});

// Form Validation
const checkoutButton = document.querySelector(".checkout-button");
checkoutButton.disabled = true;
const form = document.querySelector("#checkoutForm");
form.addEventListener("keyup", function () {
  for (let i = 0; i < form.elements.length; i++) {
    if (form.elements[i].value.length !== 0) {
      checkoutButton.classList.remove("disabled");
      checkoutButton.classList.add("disabled");
    } else {
      return false;
    }
  }
  checkoutButton.disabled = false;
  checkoutButton.classList.remove("disabled");
});

// kirim data ketika tombol checkout di klik
checkoutButton.addEventListener("click", async (e) => {
  e.preventDefault();
  const formData = new FormData(form);
  const data = new URLSearchParams(formData);
  // meminta transaction token menggunakan ajax / fetch
  try {
    const response = await fetch("/api/place-order", {
      method: "POST",
      body: data,
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.token) {
      throw new Error(result.error || "Gagal membuat token pembayaran");
    }
    window.snap.pay(result.token, {
      onSuccess: (res) => console.log(res),
      onPending: (res) => console.log(res),
      onError: (res) => console.error(res),
      onClose: () => console.log("Snap ditutup"),
    });
  } catch (error) {
    console.log(error.message);
  }
});
