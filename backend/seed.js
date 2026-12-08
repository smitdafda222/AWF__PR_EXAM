require('dotenv').config();
const dns = require('dns');
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch {}
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

const seedHubs = [
  {
    name: 'Anand Central Hub',
    city: 'Anand',
    pincode: '388001',
    isOperational: true,
  },
  {
    name: 'Ahmedabad Express Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true,
  },
  {
    name: 'Vadodara South Hub',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: true,
  },
  {
    name: 'Surat Ring Road Hub',
    city: 'Surat',
    pincode: '395002',
    isOperational: false,
  },
];

async function runSeed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding');

    const existingHubs = await Hub.countDocuments();
    if (existingHubs === 0) {
      const inserted = await Hub.insertMany(seedHubs);
      console.log(`Seeded ${inserted.length} hubs (including 1 non-operational hub).`);
    } else {
      console.log(`Hubs collection already has ${existingHubs} documents.`);
    }

    const agentEmail = 'agent@swiftparcel.in';
    const existingAgent = await Customer.findOne({ email: agentEmail });
    if (!existingAgent) {
      const hashedPassword = await bcrypt.hash('Agent@123', 10);
      await Customer.create({
        name: 'SwiftParcel Delivery Agent',
        email: agentEmail,
        password: hashedPassword,
        phone: '9876543210',
        role: 'agent',
      });
      console.log('Seeded delivery agent account: agent@swiftparcel.in / Agent@123');
    } else {
      console.log('Delivery agent account already exists.');
    }

    const customerEmail = 'smit@swiftparcel.in';
    const existingCustomer = await Customer.findOne({ email: customerEmail });
    if (!existingCustomer) {
      const hashedPassword = await bcrypt.hash('Customer@123', 10);
      await Customer.create({
        name: 'Smit Dafda',
        email: customerEmail,
        password: hashedPassword,
        phone: '9876501234',
        role: 'customer',
      });
      console.log('Seeded customer account: smit@swiftparcel.in / Customer@123');
    } else {
      console.log('Sample customer account already exists.');
    }

    await mongoose.disconnect();
    console.log('Seed complete.');
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
}

runSeed();
