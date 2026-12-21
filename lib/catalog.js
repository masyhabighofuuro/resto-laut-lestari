(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.RestoCatalog = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const MENU_DESCRIPTION =
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi.";

  const catalog = [
    // Paket Bundling
    {
      id: 101,
      name: "Paket Hemat Duo",
      price: 57000,
      originalPrice: 63000,
      fullStars: 5,
      partialStar: null,
      category: "bundling",
      img: "img/bundling-image/paket-hemat-duo.webp",
      description:
        "Paket Hemat Duo cocok untuk menikmati sajian laut bersama pasangan atau sahabat. Porsinya pas untuk makan siang santai, makan malam, maupun akhir pekan. Perpaduan rasa gurih dan harga bundling yang hemat menjadikannya pilihan praktis. Sajikan selagi hangat untuk melengkapi momen makan berdua yang sederhana, nyaman, dan berkesan.",
    },
    {
      id: 102,
      name: "Paket Bakar Madu",
      price: 76000,
      originalPrice: 85000,
      fullStars: 4,
      partialStar: "star-8",
      category: "bundling",
      img: "img/bundling-image/paket-bakar-madu.webp",
      description:
        "Paket Bakar Madu menghadirkan sajian laut dengan perpaduan rasa manis gurih serta aroma bakaran menggoda. Nikmati bersama nasi hangat untuk santapan yang lebih memuaskan. Cocok disajikan saat berkumpul dengan keluarga atau teman, maupun untuk merayakan momen spesial. Pilihan bundling ini praktis bagi pencinta hidangan bakar yang lezat.",
    },
    {
      id: 103,
      name: "Paket Pepes Nusantara",
      price: 69000,
      originalPrice: 77000,
      fullStars: 4,
      partialStar: "star-5",
      category: "bundling",
      img: "img/bundling-image/paket-pepes-nusantara.webp",
      description:
        "Paket Pepes Nusantara mengangkat cita rasa rempah khas masakan tradisional Indonesia. Pepes beraroma harum ini menghadirkan suasana rumahan yang hangat di meja makan. Nikmati bersama nasi hangat saat makan siang atau malam. Paket bundling ini cocok untuk berbagi hidangan bersama keluarga dan sahabat dalam suasana santai dan akrab.",
    },
    {
      id: 104,
      name: "Paket Sop Ikan Hangat",
      price: 66000,
      originalPrice: 73000,
      fullStars: 4,
      partialStar: "star-6",
      category: "bundling",
      img: "img/bundling-image/paket-sop-ikan-hangat.webp",
      description:
        "Paket Sop Ikan Hangat menawarkan sajian berkuah dengan aroma lembut dan rasa gurih menyegarkan. Nikmati ikan dan kuahnya selagi hangat untuk santapan yang nyaman, terutama saat berkumpul bersama keluarga. Praktis untuk makan siang atau malam, paket ini melengkapi meja makan dengan hidangan sederhana yang terasa akrab dan menenangkan.",
    },
    {
      id: 105,
      name: "Paket Goreng Sharing",
      price: 128000,
      originalPrice: 142000,
      fullStars: 4,
      partialStar: "star-4",
      category: "bundling",
      img: "img/bundling-image/paket-goreng-sharing.webp",
      description:
        "Paket Goreng Sharing menghadirkan sajian laut goreng dengan tekstur renyah dan rasa gurih yang menggugah selera. Porsinya cocok untuk berbagi, sehingga semua dapat mencicipi hidangan sambil bertukar cerita. Pas untuk makan bersama keluarga atau teman, terutama saat akhir pekan. Nikmati selagi hangat agar kerenyahannya tetap terasa.",
    },
    {
      id: 106,
      name: "Paket Premium Kepiting",
      price: 166000,
      originalPrice: 184000,
      fullStars: 4,
      partialStar: "star-7",
      category: "bundling",
      img: "img/bundling-image/paket-premium-kepiting.webp",
      description:
        "Paket Premium Kepiting menjadikan kepiting sebagai sajian utama untuk pengalaman bersantap istimewa. Cocok bagi pencinta hidangan laut yang ingin merayakan momen spesial bersama keluarga, pasangan, atau sahabat. Sajikan di tengah meja agar semua dapat berbagi. Paket ini pas untuk jamuan akhir pekan atau perayaan kecil, serta nikmat disantap bersama hidangan pendamping favorit.",
    },

    // Menu Makanan
    {
      id: 201,
      name: "Udang Bakar Madu",
      price: 40000,
      category: "makanan",
      img: "img/menu/udang-bakar-madu.jpg",
      description: MENU_DESCRIPTION,
    },
    {
      id: 202,
      name: "Cakalang Bakar",
      price: 55000,
      category: "makanan",
      img: "img/menu/cakalang-bakar.jpg",
      description: MENU_DESCRIPTION,
    },
    {
      id: 203,
      name: "Cumi Goreng Tepung",
      price: 30000,
      category: "makanan",
      img: "img/menu/cumi-goreng-tepung.jpg",
      description: MENU_DESCRIPTION,
    },
    {
      id: 204,
      name: "Kepiting Asam Manis",
      price: 70000,
      category: "makanan",
      img: "img/menu/kepiting-asam-manis.jpg",
      description: MENU_DESCRIPTION,
    },
    {
      id: 205,
      name: "Kerang Saus Padang",
      price: 32000,
      category: "makanan",
      img: "img/menu/kerang-asam-manis.jpg",
      description: MENU_DESCRIPTION,
    },
    {
      id: 206,
      name: "Cumi Hitam",
      price: 35000,
      category: "makanan",
      img: "img/menu/cumi-hitam.jpg",
      description: MENU_DESCRIPTION,
    },
    {
      id: 207,
      name: "Gurame Asam Manis",
      price: 45000,
      category: "makanan",
      img: "img/menu/gurame-asam-manis.jpg",
      description: MENU_DESCRIPTION,
    },
    {
      id: 208,
      name: "Pepes Ikan",
      price: 32000,
      category: "makanan",
      img: "img/menu/pepes-ikan.jpeg",
      description: MENU_DESCRIPTION,
    },
    {
      id: 209,
      name: "Sop Ikan Kuah Kuning",
      price: 42000,
      category: "makanan",
      img: "img/menu/pindang-ikan.jpg",
      description: MENU_DESCRIPTION,
    },
    {
      id: 210,
      name: "Udang Goreng Mentega",
      price: 40000,
      category: "makanan",
      img: "img/menu/udang-goreng-mentega.jpg",
      description: MENU_DESCRIPTION,
    },

    // Menu Karbo & Sambal
    {
      id: 301,
      name: "Nasi Putih",
      price: 8000,
      category: "karbo-sambal",
      img: "img/menu/nasi-putih.jpg",
      description: MENU_DESCRIPTION,
    },
    {
      id: 302,
      name: "Kentang Goreng",
      price: 15000,
      category: "karbo-sambal",
      img: "img/menu/kentang-goreng.jpg",
      description: MENU_DESCRIPTION,
    },
    {
      id: 303,
      name: "Sambal Kecap",
      price: 5000,
      category: "karbo-sambal",
      img: "img/menu/sambal-kecap.jpg",
      description: MENU_DESCRIPTION,
    },
    {
      id: 304,
      name: "Sambal Dabu-dabu",
      price: 11000,
      category: "karbo-sambal",
      img: "img/menu/Sambal-Dabu-Dabu.jpg",
      description: MENU_DESCRIPTION,
    },

    // Menu Minuman
    {
      id: 401,
      name: "Air Mineral",
      price: 5000,
      category: "minuman",
      img: "img/menu/air-mineral.jpg",
      description: MENU_DESCRIPTION,
    },
    {
      id: 402,
      name: "Es Jeruk",
      price: 9000,
      category: "minuman",
      img: "img/menu/es-jeruk.jpg",
      description: MENU_DESCRIPTION,
    },
    {
      id: 403,
      name: "Es Kelapa Muda",
      price: 12000,
      category: "minuman",
      img: "img/menu/es-kelapa-muda.jpg",
      description: MENU_DESCRIPTION,
    },
    {
      id: 404,
      name: "Es Teh",
      price: 6000,
      category: "minuman",
      img: "img/menu/es-teh.jpg",
      description: MENU_DESCRIPTION,
    },
    {
      id: 405,
      name: "Teh Hangat",
      price: 5000,
      category: "minuman",
      img: "img/menu/teh-hangat.jpg",
      description: MENU_DESCRIPTION,
    },
  ];

  const sections = [
    {
      id: "makanan",
      title: "Menu Makanan",
      intro:
        "Nikmati hidangan laut segar, diracik dengan beragam bumbu untuk kuliner lezat dan pengalaman yang berkesan.",
    },
    {
      id: "karbo-sambal",
      title: "Menu Karbo & Sambal",
      intro:
        "Lengkapi hidangan laut dengan pilihan karbohidrat seperti nasi putih dan kentang goreng, serta aneka sambal pelengkap.",
    },
    {
      id: "minuman",
      title: "Menu Minuman",
      intro:
        "Nikmati minuman segar, mulai dari air mineral hingga es jeruk, sebagai pelengkap hidangan laut yang lezat.",
    },
  ];

  const catalogById = new Map(catalog.map((item) => [item.id, item]));

  return { catalog, catalogById, sections };
});
