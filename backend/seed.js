require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Product = require('./models/Product');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  if (!(await User.findOne({ email: 'admin@shopsphere.com' })))
    await User.create({ name: 'Admin', email: 'admin@shopsphere.com', password: 'Admin@123', role: 'admin' });
  if (!(await Product.countDocuments()))
    await Product.insertMany([
      { name: 'Wireless Mouse', description: '2.4GHz silent-click mouse', price: 799, stock: 40, category: 'Accessories' },
      { name: 'Mechanical Keyboard', description: 'Hot-swappable, blue switches', price: 3499, stock: 15, category: 'Accessories' },
      { name: 'USB-C Hub 7-in-1', description: 'HDMI, SD, 3x USB-A, PD', price: 1899, stock: 25, category: 'Accessories' },
      { name: 'Laptop Stand', description: 'Aluminium, adjustable', price: 1299, stock: 30, category: 'Office' },
      { name: 'Noise-Cancelling Headphones', description: '30h battery', price: 5999, stock: 10, category: 'Audio' },
      { name: 'Bluetooth Speaker', description: 'Waterproof, 12h playtime', price: 2199, stock: 20, category: 'Audio' },
    ]);
  console.log('Seeded. Admin login: admin@shopsphere.com / Admin@123');
  process.exit(0);
})();
