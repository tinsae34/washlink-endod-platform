export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
}

export const MENU_ITEMS: MenuItem[] = [
  {
    id: '1',
    name: 'Beef Burger',
    description: 'Juicy beef patty with fresh vegetables and special sauce',
    price: 45.00,
    stock: 25,
    category: 'Burgers',
  },
  {
    id: '2',
    name: 'Chicken Burger',
    description: 'Crispy chicken breast with lettuce and mayo',
    price: 40.00,
    stock: 30,
    category: 'Burgers',
  },
  {
    id: '3',
    name: 'Chicken Wrap',
    description: 'Grilled chicken with crispy lettuce and tomato',
    price: 35.00,
    stock: 5,
    category: 'Wraps',
  },
  {
    id: '4',
    name: 'Veggie Wrap',
    description: 'Fresh vegetables with hummus and herbs',
    price: 32.00,
    stock: 0,
    category: 'Wraps',
  },
  {
    id: '5',
    name: 'French Fries',
    description: 'Golden crispy fries with salt',
    price: 15.00,
    stock: 50,
    category: 'Sides',
  },
  {
    id: '6',
    name: 'Onion Rings',
    description: 'Crispy battered onion rings',
    price: 18.00,
    stock: 20,
    category: 'Sides',
  },
  {
    id: '7',
    name: 'Cola',
    description: 'Chilled soft drink',
    price: 10.00,
    stock: 100,
    category: 'Beverages',
  },
  {
    id: '8',
    name: 'Fresh Orange Juice',
    description: 'Freshly squeezed orange juice',
    price: 12.00,
    stock: 40,
    category: 'Beverages',
  },
  {
    id: '9',
    name: 'Cheese Pizza Slice',
    description: 'Classic cheese pizza with fresh mozzarella',
    price: 40.00,
    stock: 8,
    category: 'Pizza',
  },
  {
    id: '10',
    name: 'Pepperoni Pizza Slice',
    description: 'Pizza with pepperoni and extra cheese',
    price: 50.00,
    stock: 12,
    category: 'Pizza',
  },
  {
    id: '11',
    name: 'Caesar Salad',
    description: 'Fresh greens with Caesar dressing and croutons',
    price: 30.00,
    stock: 15,
    category: 'Salads',
  },
  {
    id: '12',
    name: 'Greek Salad',
    description: 'Feta cheese, olives, and fresh vegetables',
    price: 35.00,
    stock: 10,
    category: 'Salads',
  },
];

export const DEMO_ACCOUNTS = [
  { email: 'demo@msaqa.com', password: 'demo123' },
  { email: 'user@msaqa.com', password: 'password123' },
];
