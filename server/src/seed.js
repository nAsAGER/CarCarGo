const mongoose = require('mongoose');
const Driver = require('./models/Driver');

// 连接数据库
mongoose.connect('mongodb://127.0.0.1:27017/carpool', {
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000
})
.then(() => console.log('Connected to MongoDB'))
.catch(err => {
  console.error('MongoDB connection error:', err);
  process.exit(1);
});

// 添加测试数据
const seedDrivers = async () => {
  try {
    // 清除现有数据
    await Driver.deleteMany({});

    // 添加新数据
    const driver = new Driver({
      name: '张三',
      avatar: 'https://randomuser.me/api/portraits/men/1.jpg',
      carModel: 'Toyota Camry',
      licensePlate: 'ABC123'
    });

    await driver.save();
    console.log('Test driver added successfully');
    process.exit();
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedDrivers(); 