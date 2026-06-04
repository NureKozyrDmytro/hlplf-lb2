export const products = [
  {
    id: 1,
    name: "Ноутбук Lenovo IdeaPad Slim",
    category: "Ноутбуки",
    price: 26999,
    rating: 4.7,
    stock: 8,
    image:
      "https://m.media-amazon.com/images/I/71m7j1roLZL._AC_SY300_SX300_QL70_ML2_.jpg?auto=format&fit=crop&w=900&q=80",
    description: "Легкий ноутбук для навчання, роботи з документами та веброзробки."
  },
  {
    id: 2,
    name: "Смартфон Samsung Galaxy A",
    category: "Смартфони",
    price: 12999,
    rating: 4.5,
    stock: 15,
    image:
      "https://m.media-amazon.com/images/I/71bPV1OqZeL._AC_SX300_SY300_QL70_ML2_.jpg?auto=format&fit=crop&w=900&q=80",
    description: "Смартфон з яскравим дисплеєм, швидкою зарядкою та якісною камерою."
  },
  {
    id: 3,
    name: "Навушники Sony WH",
    category: "Аудіо",
    price: 7999,
    rating: 4.8,
    stock: 11,
    image:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQKTIdyThjOVESphMy7smNqWNw-8lPbJDqfbg&s?auto=format&fit=crop&w=900&q=80",
    description: "Бездротові навушники з шумозаглушенням і тривалим часом роботи."
  },
  {
    id: 4,
    name: "Монітор LG UltraWide",
    category: "Монітори",
    price: 10999,
    rating: 4.6,
    stock: 6,
    image:
      "https://m.media-amazon.com/images/I/71T2RuKIMfL._AC_SY300_SX300_QL70_ML2_.jpg?auto=format&fit=crop&w=900&q=80",
    description: "Широкоформатний монітор для коду, дизайну та багатозадачності."
  },
  {
    id: 5,
    name: "Клавіатура Keychron K2",
    category: "Аксесуари",
    price: 4299,
    rating: 4.9,
    stock: 20,
    image:
      "https://keychron.pt/cdn/shop/products/Keychron-K2-Wireless-Mechanical-Keyboard-German-ISO-DE-QWERTZ-Gateron-red-switch-RGB-light-white-backlit.jpg?auto=format&fit=crop&w=900&q=80",
    description: "Механічна клавіатура з Bluetooth і комфортним ходом клавіш."
  },
  {
    id: 6,
    name: "Миша Logitech MX Master",
    category: "Аксесуари",
    price: 3899,
    rating: 4.7,
    stock: 18,
    image:
      "https://m.media-amazon.com/images/I/611TYVk3zEL._AC_SY300_SX300_QL70_ML2_.jpg?auto=format&fit=crop&w=900&q=80",
    description: "Ергономічна миша для продуктивної роботи та точного керування."
  },
  {
    id: 7,
    name: "Ноутбук Acer Aspire 5",
    category: "Ноутбуки",
    price: 21999,
    rating: 4.8,
    stock: 9,
    image: "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=900&q=80",
    description: "Універсальний ноутбук для навчання, офісних задач і роботи з браузером."
  },
  {
    id: 8,
    name: "Смартфон Xiaomi Redmi Note",
    category: "Смартфони",
    price: 9999,
    rating: 4.6,
    stock: 12,
    image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=900&q=80",
    description: "Смартфон із великим екраном, гарною автономністю та швидкою зарядкою."
  },
  {
    id: 9,
    name: "SSD Samsung T7 Portable",
    category: "Аксесуари",
    price: 4599,
    rating: 4.9,
    stock: 24,
    image: "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&w=900&q=80",
    description: "Компактний швидкий накопичувач для резервних копій, проєктів і великих файлів."
  },
  {
    id: 10,
    name: "Вебкамера Logitech StreamCam",
    category: "Аксесуари",
    price: 5299,
    rating: 4.5,
    stock: 14,
    image: "https://images.unsplash.com/photo-1618329027137-a520b57c6606?auto=format&fit=crop&w=900&q=80",
    description: "Вебкамера Full HD для онлайн-занять, дзвінків і стримінгу."
  },
  {
    id: 11,
    name: "Монітор Samsung Smart Monitor",
    category: "Монітори",
    price: 8999,
    rating: 4.4,
    stock: 16,
    image: "https://images.unsplash.com/photo-1585792180666-f7347c490ee2?auto=format&fit=crop&w=900&q=80",
    description: "Монітор для навчання, роботи, перегляду контенту та підключення ноутбука."
  },
  {
    id: 12,
    name: "Портативна колонка JBL Charge",
    category: "Аудіо",
    price: 5999,
    rating: 4.7,
    stock: 17,
    image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=80",
    description: "Гучна бездротова колонка із захистом від вологи та тривалою автономністю."
  }
];

export const users = [
  {
    id: 1,
    name: "Student 11",
    email: "student11@example.com",
    passwordHash: "$2b$10$WHjzvyrp/gL49eAepFuAXuH8wJOJPAhZZscKUIGzubgtO8qe3UhtS",
    role: "user"
  }
];

export const orders = [
  {
    id: 1,
    userId: 1,
    customer: {
      name: "Student 11",
      email: "student11@example.com",
      phone: "+380991112233",
      address: "Київ, навчальна аудиторія"
    },
    items: [
      { productId: 1, quantity: 1, price: 26999 },
      { productId: 5, quantity: 1, price: 4299 }
    ],
    total: 31298,
    status: "processing",
    createdAt: "2026-05-23T09:00:00.000Z"
  }
];
