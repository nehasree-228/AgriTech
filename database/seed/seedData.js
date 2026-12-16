import 'dotenv/config';
import mongoose from 'mongoose';
import { User, Product, Order, Land, LeaseRequest, Complaint } from '../models/index.js';
import { connectDB, disconnectDB } from '../config/db.js';

export async function seedIfEmpty() {
  const userCount = await User.countDocuments();
  if (userCount > 0) return false;

  console.log('Seeding AgriTech database with 10+ items per category and entity...');

  const users = await User.create([
    {
      name: 'Rajeshwari Patil',
      email: 'farmer@agritech.in',
      password: 'password123',
      role: 'farmer',
      phone: '+91 98230 11223',
      location: 'Nashik, Maharashtra',
      farmerProfile: {
        farmName: 'Sahyadri Organic Orchards',
        acreage: 18.5,
        primaryCrops: ['Pomegranates', 'Red Onions', 'Turmeric', 'Alphonso Mangoes'],
        bio: 'Third-generation farmer practicing zero-budget natural farming and drip irrigation across 18.5 acres.',
        certifications: ['NPOP Organic', 'Good Agricultural Practice'],
      },
    },
    {
      name: 'Harpreet Singh Gill',
      email: 'harpreet@agritech.in',
      password: 'password123',
      role: 'farmer',
      phone: '+91 98150 44556',
      location: 'Ludhiana, Punjab',
      farmerProfile: {
        farmName: 'Sutlej Heritage Farms',
        acreage: 26,
        primaryCrops: ['Basmati Rice', 'Sharbati Wheat', 'Valencia Oranges', 'Mustard'],
        bio: 'Specializing in heritage grain cultivation and direct-to-retailer supply chains.',
        certifications: ['FSSAI Verified'],
      },
    },
    {
      name: 'Meenakshi Sundaram',
      email: 'meenakshi@agritech.in',
      password: 'password123',
      role: 'farmer',
      phone: '+91 94430 77881',
      location: 'Coimbatore, Tamil Nadu',
      farmerProfile: {
        farmName: 'Kaveri Natural Collective',
        acreage: 14,
        primaryCrops: ['Black Pepper', 'Green Cardamom', 'Coconuts', 'Ragi'],
        bio: 'Women-led farmer collective producing spice-belt crops and cold-pressed coconut oils.',
        certifications: ['India Organic', 'Spices Board Registered'],
      },
    },
    {
      name: 'Ananya Deshmukh',
      email: 'customer@agritech.in',
      password: 'password123',
      role: 'customer',
      phone: '+91 97654 22334',
      location: 'Pune, Maharashtra',
    },
    {
      name: 'Rohan Kulkarni',
      email: 'rohan@agritech.in',
      password: 'password123',
      role: 'customer',
      phone: '+91 97654 88990',
      location: 'Nagpur, Maharashtra',
    },
    {
      name: 'GreenBasket Fresh Mart',
      email: 'shop@agritech.in',
      password: 'password123',
      role: 'shop',
      businessName: 'GreenBasket Fresh Mart',
      phone: '+91 99001 77889',
      location: 'Bengaluru, Karnataka',
    },
    {
      name: 'OrchardPress Juicery',
      email: 'juice@agritech.in',
      password: 'password123',
      role: 'juice_business',
      businessName: 'OrchardPress Cold-Pressed Juices',
      phone: '+91 98450 66112',
      location: 'Hyderabad, Telangana',
    },
    {
      name: 'Kamdhenu Goshala Trust',
      email: 'goshala@agritech.in',
      password: 'password123',
      role: 'goshala',
      businessName: 'Kamdhenu Goshala & Vedic Dairy',
      phone: '+91 94250 33445',
      location: 'Indore, Madhya Pradesh',
    },
    {
      name: 'Vikramaditya Rao',
      email: 'landowner@agritech.in',
      password: 'password123',
      role: 'landowner',
      phone: '+91 98480 99001',
      location: 'Guntur, Andhra Pradesh',
    },
    {
      name: 'Saraswati Devi',
      email: 'saraswati@agritech.in',
      password: 'password123',
      role: 'landowner',
      phone: '+91 98290 55443',
      location: 'Udaipur, Rajasthan',
    },
    {
      name: 'Platform Administrator',
      email: 'admin@agritech.in',
      password: 'password123',
      role: 'admin',
      phone: '+91 90000 00001',
      location: 'New Delhi, India',
    },
  ]);

  const [
    farmer1,
    farmer2,
    farmer3,
    customer1,
    customer2,
    shop,
    juiceBiz,
    goshala,
    landowner1,
    landowner2,
  ] = users;

  const farmers = [farmer1, farmer2, farmer3];
  const dayMs = 86400000;

  const categoryCatalog = {
    'Grains & Cereals': [
      ['Aged 1121 Basmati Rice', 4200, 'quintal', 35, 'weekly', 10, false, 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80'],
      ['Sharbati Whole Wheat', 3100, 'quintal', 60, 'none', 0, true, 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=800&q=80'],
      ['Sprouted Finger Millet (Ragi)', 85, 'kg', 320, 'none', 0, false, 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80'],
      ['Sona Masoori Raw Rice', 3600, 'quintal', 48, 'daily', 12, false, 'https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?auto=format&fit=crop&w=800&q=80'],
      ['Organic Pearl Millet (Bajra)', 64, 'kg', 410, 'none', 0, true, 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=800&q=80'],
      ['Khapli Emmer Wheat', 110, 'kg', 190, 'weekly', 8, false, 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=800&q=80'],
      ['Foxtail Millet (Kangni)', 95, 'kg', 240, 'none', 0, false, 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80'],
      ['Sorghum Jowar Grain', 58, 'kg', 520, 'none', 0, true, 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80'],
      ['Black Rice (Chak-Hao)', 185, 'kg', 120, 'daily', 15, false, 'https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?auto=format&fit=crop&w=800&q=80'],
      ['Yellow Sweet Corn Kernels', 2200, 'quintal', 42, 'none', 0, true, 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=800&q=80'],
    ],
    'Fresh Vegetables': [
      ['Nashik Red Onions (Surplus)', 32, 'kg', 1800, 'daily', 22, true, 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=800&q=80'],
      ['Vine-Ripened Heirloom Tomatoes', 420, 'crate', 110, 'daily', 15, true, 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=800&q=80'],
      ['Fresh Baby Spinach & Fenugreek', 48, 'kg', 210, 'none', 0, false, 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=800&q=80'],
      ['Indore Chipsona Potatoes', 28, 'kg', 1400, 'weekly', 10, true, 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=800&q=80'],
      ['Ooty English Carrots', 54, 'kg', 360, 'none', 0, false, 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?auto=format&fit=crop&w=800&q=80'],
      ['Tender Okra (Bhindi)', 46, 'kg', 280, 'none', 0, false, 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80'],
      ['Green Bell Peppers (Capsicum)', 68, 'kg', 195, 'daily', 12, false, 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?auto=format&fit=crop&w=800&q=80'],
      ['Purple Brinjal (Bharta)', 38, 'kg', 310, 'none', 0, false, 'https://images.unsplash.com/photo-1615484477778-ca3b77940c25?auto=format&fit=crop&w=800&q=80'],
      ['Sweet Red Beetroot', 44, 'kg', 275, 'weekly', 14, false, 'https://images.unsplash.com/photo-1593105544559-ecb03bf76f82?auto=format&fit=crop&w=800&q=80'],
      ['Farm-Fresh Cauliflower Heads', 35, 'kg', 440, 'none', 0, true, 'https://images.unsplash.com/photo-1568584711075-3d021a7c3ca3?auto=format&fit=crop&w=800&q=80'],
    ],
    'Orchard Fruits': [
      ['Bhagwa Pomegranates (Grade A)', 145, 'kg', 420, 'daily', 18, false, 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=800&q=80'],
      ['Valencia Sweet Oranges (Juicing)', 68, 'kg', 950, 'daily', 12, true, 'https://images.unsplash.com/photo-1582979512210-99b6a53386f9?auto=format&fit=crop&w=800&q=80'],
      ['Tender Green Coconuts (Bulk)', 42, 'kg', 1200, 'none', 0, false, 'https://images.unsplash.com/photo-1580984969071-a8da5656c2fb?auto=format&fit=crop&w=800&q=80'],
      ['Ratnagiri Alphonso Mangoes', 890, 'dozen', 85, 'daily', 10, false, 'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=800&q=80'],
      ['Nashik Thompson Seedless Grapes', 115, 'kg', 340, 'weekly', 15, false, 'https://images.unsplash.com/photo-1537640538966-79f369143f8f?auto=format&fit=crop&w=800&q=80'],
      ['Allahabad Pink Guavas', 62, 'kg', 480, 'none', 0, true, 'https://images.unsplash.com/photo-1536511132770-e5058c7e8c46?auto=format&fit=crop&w=800&q=80'],
      ['Coorg Mandarin Oranges', 78, 'kg', 510, 'none', 0, false, 'https://images.unsplash.com/photo-1582979512210-99b6a53386f9?auto=format&fit=crop&w=800&q=80'],
      ['Red Lady Papaya (Juicing Lot)', 34, 'kg', 780, 'daily', 20, true, 'https://images.unsplash.com/photo-1517282009859-f000ec3b26fe?auto=format&fit=crop&w=800&q=80'],
      ['Kew Pineapples (Vazhakulam)', 58, 'kg', 620, 'weekly', 12, false, 'https://images.unsplash.com/photo-1550258987-190a2d41a8ba?auto=format&fit=crop&w=800&q=80'],
      ['Seedless Crimson Watermelons', 26, 'kg', 1100, 'none', 0, true, 'https://images.unsplash.com/photo-1589984662646-e7b2e4962f18?auto=format&fit=crop&w=800&q=80'],
    ],
    'Dairy & Goshala': [
      ['A2 Gir Cow Cultured Ghee', 1350, 'liter', 48, 'none', 0, false, 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=800&q=80'],
      ['Goshala Fresh Green Fodder', 2600, 'ton', 28, 'weekly', 14, true, 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80'],
      ['Raw A2 Sahiwal Cow Milk', 76, 'liter', 180, 'daily', 8, false, 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=800&q=80'],
      ['Dry Wheat Straw (Bhusa) Bales', 4200, 'ton', 22, 'none', 0, true, 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80'],
      ['Farm-Fresh Malai Paneer', 380, 'kg', 65, 'none', 0, false, 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=800&q=80'],
      ['Sun-Dried Cow Dung Cakes', 180, 'bag', 240, 'weekly', 10, false, 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=800&q=80'],
      ['Probiotic Cultured Buttermilk', 42, 'liter', 150, 'daily', 10, false, 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=800&q=80'],
      ['Goshala Panchagavya Ark', 195, 'liter', 90, 'none', 0, false, 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=800&q=80'],
      ['Maize Silage Fodder Bales', 3800, 'ton', 19, 'none', 0, true, 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=800&q=80'],
      ['White Makhan (Hand-Churned)', 740, 'kg', 34, 'weekly', 12, false, 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?auto=format&fit=crop&w=800&q=80'],
    ],
    'Pulses & Spices': [
      ['Salem Single-Origin Turmeric', 190, 'kg', 250, 'none', 0, false, 'https://images.unsplash.com/photo-1615485500704-8e990f9900f7?auto=format&fit=crop&w=800&q=80'],
      ['Malabar Bold Black Pepper', 620, 'kg', 180, 'weekly', 10, false, 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80'],
      ['Organic Green Moong Dal', 138, 'kg', 450, 'none', 0, false, 'https://images.unsplash.com/photo-1585996746293-7f8a1e72c64c?auto=format&fit=crop&w=800&q=80'],
      ['Idukki Green Cardamom (8mm)', 1850, 'kg', 45, 'daily', 12, false, 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80'],
      ['Guntur Teja Red Chillies', 240, 'kg', 310, 'none', 0, true, 'https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=800&q=80'],
      ['Unpolished Toor (Arhar) Dal', 152, 'kg', 520, 'weekly', 8, false, 'https://images.unsplash.com/photo-1585996746293-7f8a1e72c64c?auto=format&fit=crop&w=800&q=80'],
      ['Kabuli Chickpeas (Chana)', 128, 'kg', 390, 'none', 0, false, 'https://images.unsplash.com/photo-1515543904379-3d757afe72e4?auto=format&fit=crop&w=800&q=80'],
      ['Unjha Cumin Seeds (Jeera)', 340, 'kg', 165, 'daily', 10, false, 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80'],
      ['Rajasthan Coriander Seeds', 145, 'kg', 290, 'none', 0, true, 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80'],
      ['Black Urad Dal (Whole)', 142, 'kg', 340, 'none', 0, false, 'https://images.unsplash.com/photo-1585996746293-7f8a1e72c64c?auto=format&fit=crop&w=800&q=80'],
    ],
    'Organic Inputs': [
      ['Vermi-Compost & Panchagavya Kit', 480, 'bag', 140, 'weekly', 15, false, 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=800&q=80'],
      ['Cold-Pressed Mustard Oil Cake', 720, 'bag', 95, 'none', 0, false, 'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=800&q=80'],
      ['Neem Cake & Azolla Bio-Starter', 390, 'bag', 160, 'none', 0, false, 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=800&q=80'],
      ['Jeevamrutham Bio-Culture Drum', 560, 'liter', 75, 'daily', 10, false, 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=800&q=80'],
      ['Coco-Peat Nursery Blocks (5kg)', 220, 'bag', 310, 'weekly', 12, true, 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=800&q=80'],
      ['Trichoderma Bio-Fungicide', 310, 'kg', 125, 'none', 0, false, 'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=800&q=80'],
      ['Seaweed Liquid Bio-Stimulant', 490, 'liter', 85, 'daily', 14, false, 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=800&q=80'],
      ['Bone Meal Phosphorus Powder', 420, 'bag', 110, 'none', 0, false, 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=800&q=80'],
      ['Rhizobium Nitrogen Inoculant', 260, 'kg', 140, 'none', 0, false, 'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=800&q=80'],
      ['Wood Ash & Biochar Soil Mix', 350, 'bag', 180, 'weekly', 10, true, 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=800&q=80'],
    ],
  };

  const productDocs = [];
  for (const [category, items] of Object.entries(categoryCatalog)) {
    items.forEach(([name, price, unit, quantity, dealType, discountPercent, isSurplus, img], idx) => {
      const f = farmers[idx % farmers.length];
      productDocs.push({
        farmer: f._id,
        name,
        category,
        description: `Verified farm-direct ${name.toLowerCase()} from ${f.farmerProfile.farmName}.`,
        price,
        unit,
        quantity,
        location: f.location,
        isSurplus,
        images: [img],
        deal: {
          isActive: dealType !== 'none',
          type: dealType,
          discountPercent,
          expiresAt:
            dealType === 'daily'
              ? new Date(Date.now() + dayMs)
              : dealType === 'weekly'
              ? new Date(Date.now() + 7 * dayMs)
              : null,
        },
      });
    });
  }

  const products = await Product.create(productDocs);

  const lands = await Land.create([
    {
      landowner: landowner1._id,
      title: 'Krishna Delta Alluvial Plot — 12 Acres',
      location: 'Guntur, Andhra Pradesh',
      soilType: 'Alluvial',
      waterAvailability: 'Canal Irrigation',
      acreage: 12,
      rentalPrice: 28000,
      rentalPeriod: 'monthly',
      description: 'Fertile canal-irrigated farmland with 3-phase electricity, storage shed, and paved road access.',
      facilities: ['3-Phase Power', 'Storage Shed', 'Paved Road', 'Soil Tested'],
      images: ['https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80'],
      status: 'available',
    },
    {
      landowner: landowner1._id,
      title: 'Deccan Black Cotton Orchard Parcel — 7.5 Acres',
      location: 'Warangal, Telangana',
      soilType: 'Black Cotton',
      waterAvailability: 'Drip System',
      acreage: 7.5,
      rentalPrice: 95000,
      rentalPeriod: 'seasonal',
      description: 'Pre-installed drip irrigation network suitable for cotton, turmeric, chilies, or horticulture.',
      facilities: ['Drip Lines Installed', 'Borewell Backup', 'Fenced Perimeter'],
      images: ['https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=800&q=80'],
      status: 'available',
    },
    {
      landowner: landowner1._id,
      title: 'Godavari Riverfront Loamy Estate — 18 Acres',
      location: 'Rajahmundry, Andhra Pradesh',
      soilType: 'Loamy',
      waterAvailability: 'Riverfront',
      acreage: 18,
      rentalPrice: 360000,
      rentalPeriod: 'yearly',
      description: 'Rich loamy soil with year-round riverfront lift irrigation and worker quarters.',
      facilities: ['Lift Irrigation', 'Worker Quarters', 'Tractor Bay'],
      images: ['https://images.unsplash.com/photo-1560493676-04071c5f467b?auto=format&fit=crop&w=800&q=80'],
      status: 'leased',
    },
    {
      landowner: landowner1._id,
      title: 'Anantapur Red Soil Solar-Pump Plot — 9 Acres',
      location: 'Anantapur, Andhra Pradesh',
      soilType: 'Red Soil',
      waterAvailability: 'Borewell',
      acreage: 9,
      rentalPrice: 18500,
      rentalPeriod: 'monthly',
      description: 'Well-drained red soil ideal for groundnut, millet, pomegranate, and guava orchards.',
      facilities: ['5HP Solar Borewell', 'Tool Room', 'NH-44 Access'],
      images: ['https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=800&q=80'],
      status: 'available',
    },
    {
      landowner: landowner1._id,
      title: 'Kaveri Belt Paddy & Clay Basin — 14 Acres',
      location: 'Thanjavur, Tamil Nadu',
      soilType: 'Clay',
      waterAvailability: 'Canal Irrigation',
      acreage: 14,
      rentalPrice: 140000,
      rentalPeriod: 'seasonal',
      description: 'High water-retention clay loam suited for Samba & Kuruvai paddy, sugarcane, and banana.',
      facilities: ['Mettur Canal Turn', 'Threshing Floor', 'Grain Godown'],
      images: ['https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=800&q=80'],
      status: 'available',
    },
    {
      landowner: landowner2._id,
      title: 'Kutch Sandy-Loam Date & Fodder Block — 22 Acres',
      location: 'Bhuj, Gujarat',
      soilType: 'Sandy',
      waterAvailability: 'Rain-fed',
      acreage: 22,
      rentalPrice: 165000,
      rentalPeriod: 'yearly',
      description: 'Expansive level parcel suited for rain-fed pearl millet, castor, dates, or fodder.',
      facilities: ['Check Dam Nearby', 'Perimeter Bunding', 'Wide Tractor Track'],
      images: ['https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&w=800&q=80'],
      status: 'available',
    },
    {
      landowner: landowner2._id,
      title: 'Mewar Drip-Irrigated Spice Plot — 6 Acres',
      location: 'Udaipur, Rajasthan',
      soilType: 'Loamy',
      waterAvailability: 'Drip System',
      acreage: 6,
      rentalPrice: 21000,
      rentalPeriod: 'monthly',
      description: 'Level loamy plot with dual borewells, ideal for cumin, fenugreek, and organic vegetables.',
      facilities: ['Dual Borewell', 'Polyhouse Frame', 'Solar Fencing'],
      images: ['https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80'],
      status: 'available',
    },
    {
      landowner: landowner2._id,
      title: 'Malwa Black Cotton Soy & Wheat Farm — 16 Acres',
      location: 'Ujjain, Madhya Pradesh',
      soilType: 'Black Cotton',
      waterAvailability: 'Borewell',
      acreage: 16,
      rentalPrice: 125000,
      rentalPeriod: 'seasonal',
      description: 'Deep black cotton soil ideal for soybean, Sharbati wheat, and chickpea rotation.',
      facilities: ['2 Tube Wells', 'Tractor Shed', 'Mandis 6km Away'],
      images: ['https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=800&q=80'],
      status: 'available',
    },
    {
      landowner: landowner1._id,
      title: 'Narmada Valley Alluvial Sugarcane Belt — 11 Acres',
      location: 'Hoshangabad, Madhya Pradesh',
      soilType: 'Alluvial',
      waterAvailability: 'Canal Irrigation',
      acreage: 11,
      rentalPrice: 295000,
      rentalPeriod: 'yearly',
      description: 'Tawa canal command area parcel with high-yielding alluvial depth.',
      facilities: ['Tawa Canal', '3-Phase Pump', 'Bonded Warehouse'],
      images: ['https://images.unsplash.com/photo-1560493676-04071c5f467b?auto=format&fit=crop&w=800&q=80'],
      status: 'available',
    },
    {
      landowner: landowner2._id,
      title: 'Sahyadri Foothill Mango & Cashew Slope — 10 Acres',
      location: 'Ratnagiri, Maharashtra',
      soilType: 'Red Soil',
      waterAvailability: 'Rain-fed',
      acreage: 10,
      rentalPrice: 180000,
      rentalPeriod: 'yearly',
      description: 'Lateritic red-soil orchard block with mature contour bunds and rainwater harvesting pond.',
      facilities: ['Farm Pond', 'Pack House', 'Approach Road'],
      images: ['https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=800&q=80'],
      status: 'available',
    },
  ]);

  await LeaseRequest.create([
    { land: lands[0]._id, farmer: farmer1._id, landowner: landowner1._id, durationMonths: 24, proposedCrop: 'Organic Turmeric & Chillies', offeredPrice: 27000, message: 'Full drip team ready.', status: 'pending' },
    { land: lands[1]._id, farmer: farmer2._id, landowner: landowner1._id, durationMonths: 12, proposedCrop: 'Cotton & Pigeon Pea', offeredPrice: 92000, message: 'Experienced Kharif team.', status: 'pending' },
    { land: lands[2]._id, farmer: farmer3._id, landowner: landowner1._id, durationMonths: 36, proposedCrop: 'Banana & Turmeric', offeredPrice: 360000, message: 'Long-term organic lease.', status: 'approved' },
    { land: lands[3]._id, farmer: farmer1._id, landowner: landowner1._id, durationMonths: 18, proposedCrop: 'Pomegranate & Groundnut', offeredPrice: 18000, message: 'Solar pump compatible.', status: 'pending' },
    { land: lands[4]._id, farmer: farmer3._id, landowner: landowner1._id, durationMonths: 12, proposedCrop: 'Traditional Samba Paddy', offeredPrice: 140000, message: 'Collective of 6 farmers.', status: 'pending' },
    { land: lands[5]._id, farmer: farmer2._id, landowner: landowner2._id, durationMonths: 24, proposedCrop: 'Pearl Millet & Fodder', offeredPrice: 160000, message: 'Drought-resilient sowing.', status: 'pending' },
    { land: lands[6]._id, farmer: farmer1._id, landowner: landowner2._id, durationMonths: 12, proposedCrop: 'Cumin & Coriander', offeredPrice: 21000, message: 'Spice rotation plan.', status: 'rejected', landownerNote: 'Prefer 24-month commitment.' },
    { land: lands[7]._id, farmer: farmer2._id, landowner: landowner2._id, durationMonths: 12, proposedCrop: 'Sharbati Wheat & Soy', offeredPrice: 125000, message: 'Direct mandi tie-up.', status: 'pending' },
    { land: lands[8]._id, farmer: farmer3._id, landowner: landowner1._id, durationMonths: 24, proposedCrop: 'Sugarcane & Moong', offeredPrice: 290000, message: 'Zero-tillage plan.', status: 'pending' },
    { land: lands[9]._id, farmer: farmer1._id, landowner: landowner2._id, durationMonths: 36, proposedCrop: 'Alphonso Mango & Cashew', offeredPrice: 180000, message: 'Orchard rejuvenation.', status: 'pending' },
  ]);

  const buyers = [customer1, customer2, shop, juiceBiz, goshala];
  const statuses = ['pending', 'confirmed', 'packed', 'shipped', 'delivered'];
  const orderDocs = Array.from({ length: 10 }, (_, idx) => {
    const buyer = buyers[idx % buyers.length];
    const p = products[(idx * 5) % products.length];
    const qty = (idx % 4) + 2;
    const unitPrice = p.effectivePrice ?? p.price;
    const subtotal = Number((unitPrice * qty).toFixed(2));
    const st = statuses[idx % statuses.length];
    return {
      buyer: buyer._id,
      buyerRole: buyer.role,
      items: [
        {
          product: p._id,
          farmer: p.farmer,
          name: p.name,
          unit: p.unit,
          unitPrice,
          quantity: qty,
          subtotal,
        },
      ],
      totalAmount: subtotal,
      status: st,
      deliveryAddress: `${idx + 14}, Market Yard Road, ${buyer.location}`,
      notes: idx % 2 === 0 ? 'Morning delivery window preferred' : '',
      statusHistory: [{ status: st, note: `Order ${st}` }],
    };
  });
  await Order.create(orderDocs);

  await Complaint.create([
    { submittedBy: shop._id, category: 'order', subject: 'Moisture check requested on grain sacks', description: 'One sack had minor outer dampness.', priority: 'medium', status: 'in_review', adminResponse: 'Coordinating waterproof tarpaulin check.' },
    { submittedBy: goshala._id, category: 'platform', subject: 'Bulk fodder category filter request', description: 'Need quick filter for green fodder.', priority: 'low', status: 'open' },
    { submittedBy: customer1._id, category: 'product', subject: 'Packaging seal feedback on ghee jar', description: 'Outer tamper band was slightly loose.', priority: 'medium', status: 'resolved', adminResponse: 'Farmer switched to induction-sealed lids.' },
    { submittedBy: juiceBiz._id, category: 'order', subject: 'Cold-chain crate return pickup', description: '20 empty plastic crates ready for pickup.', priority: 'low', status: 'open' },
    { submittedBy: farmer1._id, category: 'land_lease', subject: 'Soil test PDF attachment feature', description: 'Allow attaching lab soil health cards to land listings.', priority: 'low', status: 'in_review' },
    { submittedBy: customer2._id, category: 'order', subject: 'Delayed tracking update on spice parcel', description: 'Order status remained packed for 24 hours.', priority: 'medium', status: 'resolved', adminResponse: 'Tracking synced with courier.' },
    { submittedBy: farmer2._id, category: 'account', subject: 'Update GST/FSSAI badge on profile', description: 'Renewed FSSAI certificate ready for verification.', priority: 'medium', status: 'open' },
    { submittedBy: landowner1._id, category: 'land_lease', subject: 'Seasonal rent reminder alert', description: 'Requesting automated reminder 15 days before season end.', priority: 'low', status: 'open' },
    { submittedBy: shop._id, category: 'product', subject: 'Weight tolerance check on onion bags', description: '50kg sack weighed 49.2kg due to curing moisture loss.', priority: 'high', status: 'in_review' },
    { submittedBy: farmer3._id, category: 'platform', subject: 'Tamil & Marathi UI localization request', description: 'Regional language labels for farmer studio.', priority: 'low', status: 'open' },
  ]);

  console.log('AgriTech database seeded: 60 products (10 per category), 10 lands, 11 users, 10 orders, 10 lease requests, 10 complaints.');
  return true;
}

if (process.argv[1]?.endsWith('seedData.js')) {
  connectDB()
    .then(async () => {
      await mongoose.connection.dropDatabase();
      await seedIfEmpty();
      await disconnectDB();
      process.exit(0);
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
