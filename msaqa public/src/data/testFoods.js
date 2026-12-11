// Ethiopian Test Foods Data
export const ethiopianFoods = [
  {
    _id: '1',
    name: 'አገልግል',
    nameEn: 'Agelgel',
    description: 'Traditional Ethiopian vegetable stew with cabbage, carrots, and potatoes',
    descriptionAm: 'በባህላዊ መንገድ የተሰራ የአትክልት ወጥ',
    price: 350,
    category: { _id: 'veg', name: 'Vegetarian', nameAm: 'ጾም' },
    image: null,
    available: true,
    rating: 4.5
  },
  {
    _id: '2',
    name: 'ክትፎ',
    nameEn: 'Kitfo',
    description: 'Minced raw beef, seasoned with mitmita and niter kibbeh',
    descriptionAm: 'በሚጥሚጣና በቅቤ የተቀመመ የበሬ ሥጋ',
    price: 400,
    category: { _id: 'meat', name: 'Meat', nameAm: 'ስጋ' },
    image: null,
    available: true,
    rating: 4.8
  },
  {
    _id: '3',
    name: 'ሽሮ',
    nameEn: 'Shiro',
    description: 'Creamy chickpea or broad bean stew',
    descriptionAm: 'የሽምብራ ወጥ',
    price: 100,
    category: { _id: 'veg', name: 'Vegetarian', nameAm: 'ጾም' },
    image: null,
    available: true,
    rating: 4.6
  },
  {
    _id: '4',
    name: 'በያይነት',
    nameEn: 'Beyaynet',
    description: 'Combination platter of various vegetarian dishes',
    descriptionAm: 'የተለያዩ የጾም ምግቦች ድብልቅ',
    price: 120,
    category: { _id: 'veg', name: 'Vegetarian', nameAm: 'ጾም' },
    image: null,
    available: true,
    rating: 4.7
  },
  {
    _id: '5',
    name: 'ፓስታ',
    nameEn: 'Pasta',
    description: 'Italian pasta with Ethiopian spices',
    descriptionAm: 'ፓስታ በኢትዮጵያዊ ቅመማቅመም',
    price: 150,
    category: { _id: 'pasta', name: 'Pasta', nameAm: 'ፓስታ' },
    image: null,
    available: true,
    rating: 4.3
  },
  {
    _id: '6',
    name: 'ፍርፍር',
    nameEn: 'Firfir',
    description: 'Shredded injera mixed with berbere sauce',
    descriptionAm: 'በበርበሬ ወጥ የተቀመመ የኢንጀራ ቁርጥራጭ',
    price: 100,
    category: { _id: 'traditional', name: 'Traditional', nameAm: 'ባህላዊ' },
    image: null,
    available: true,
    rating: 4.4
  },
  {
    _id: '7',
    name: 'ምስር',
    nameEn: 'Misir',
    description: 'Spicy red lentil stew',
    descriptionAm: 'የቀይ ምስር ወጥ',
    price: 120,
    category: { _id: 'veg', name: 'Vegetarian', nameAm: 'ጾም' },
    image: null,
    available: true,
    rating: 4.5
  },
  {
    _id: '8',
    name: 'ዶሮ ወጥ',
    nameEn: 'Doro Wet',
    description: 'Traditional Ethiopian chicken stew with hard-boiled eggs',
    descriptionAm: 'የባህል የዶሮ ወጥ ከእንቁላል ጋር',
    price: 350,
    category: { _id: 'meat', name: 'Meat', nameAm: 'ስጋ' },
    image: null,
    available: true,
    rating: 4.9
  }
];

export const categories = [
  { _id: 'veg', name: 'Vegetarian', nameAm: 'ጾም', icon: '🥗' },
  { _id: 'meat', name: 'Meat', nameAm: 'ስጋ', icon: '🍖' },
  { _id: 'traditional', name: 'Traditional', nameAm: 'ባህላዊ', icon: '🍽️' },
  { _id: 'pasta', name: 'Pasta', nameAm: 'ፓስታ', icon: '🍝' }
];
