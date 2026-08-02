import { connectDB } from '../config/db.js';
import mongoose from 'mongoose';
import { User } from '../models/User.js';
import { Category } from '../models/Category.js';
import { Product } from '../models/Product.js';
import { Cart } from '../models/Cart.js';
import { Order } from '../models/Order.js';
import { Payment } from '../models/Payment.js';
import { Shipment } from '../models/Shipment.js';

const CATEGORIES = [
  { name: 'T-Shirts', slug: 't-shirts', description: 'Custom printed t-shirts' },
  { name: 'Hoodies', slug: 'hoodies', description: 'Custom printed hoodies' },
  { name: 'Caps', slug: 'caps', description: 'Custom embroidered caps' },
  { name: 'Mugs', slug: 'mugs', description: 'Custom sublimation mugs' },
  { name: 'Bottles', slug: 'bottles', description: 'Custom printed bottles' },
  { name: 'Tote Bags', slug: 'tote-bags', description: 'Custom printed tote bags' },
  { name: 'Stickers', slug: 'stickers', description: 'Custom die-cut stickers' },
];

function productsFor(categoryBySlug) {
  return [
    // T-Shirts
    {
      name: 'Classic Cotton T-Shirt',
      description: 'Soft 100% cotton t-shirt, ideal for DTF and screen printing.',
      category: categoryBySlug['t-shirts']._id,
      images: ['/uploads/seed/tshirt.jpg'],
      price: 14.99,
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      colors: ['Black', 'White', 'Navy', 'Red'],
      stock: 120,
      sku: 'TEE-CLASSIC-001',
      printTypes: ['Screen Printing', 'DTF Printing'],
    },
    {
      name: 'Graphic Print Tee',
      description: 'Relaxed-fit tee with extra-wide print area, great for bold DTF graphics.',
      category: categoryBySlug['t-shirts']._id,
      images: ['/uploads/seed/tshirt-graphic.jpg'],
      price: 17.99,
      sizes: ['S', 'M', 'L', 'XL'],
      colors: ['White', 'Black'],
      stock: 90,
      sku: 'TEE-GRAPHIC-001',
      printTypes: ['DTF Printing', 'Screen Printing'],
    },
    {
      name: 'V-Neck Tee',
      description: 'Lightweight v-neck tee, tailored fit, soft-hand DTF printing.',
      category: categoryBySlug['t-shirts']._id,
      images: ['/uploads/seed/tshirt-vneck.jpg'],
      price: 16.5,
      sizes: ['S', 'M', 'L', 'XL'],
      colors: ['White', 'Grey', 'Black'],
      stock: 75,
      sku: 'TEE-VNECK-001',
      printTypes: ['DTF Printing'],
    },

    // Hoodies
    {
      name: 'Premium Pullover Hoodie',
      description: 'Heavyweight fleece hoodie with kangaroo pocket.',
      category: categoryBySlug['hoodies']._id,
      images: ['/uploads/seed/hoodie.jpg'],
      price: 34.99,
      sizes: ['S', 'M', 'L', 'XL'],
      colors: ['Black', 'Grey', 'Maroon'],
      stock: 60,
      sku: 'HOODIE-PREM-001',
      printTypes: ['DTF Printing', 'Embroidery'],
    },
    {
      name: 'Zip-Up Hoodie',
      description: 'Full-zip fleece hoodie with embroidered chest logo option.',
      category: categoryBySlug['hoodies']._id,
      images: ['/uploads/seed/hoodie-zip.jpg'],
      price: 39.99,
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      colors: ['Black', 'Navy'],
      stock: 40,
      sku: 'HOODIE-ZIP-001',
      printTypes: ['Embroidery', 'DTF Printing'],
    },
    {
      name: 'Oversized Hoodie',
      description: 'Streetwear-fit oversized hoodie, heavyweight cotton blend.',
      category: categoryBySlug['hoodies']._id,
      images: ['/uploads/seed/hoodie-oversized.jpg'],
      price: 44.99,
      sizes: ['M', 'L', 'XL', 'XXL'],
      colors: ['Beige', 'Black', 'Grey'],
      stock: 35,
      sku: 'HOODIE-OVERSIZED-001',
      printTypes: ['DTF Printing', 'Screen Printing'],
    },

    // Caps
    {
      name: 'Embroidered Baseball Cap',
      description: 'Adjustable cotton twill cap, great for embroidered logos.',
      category: categoryBySlug['caps']._id,
      images: ['/uploads/seed/cap.jpg'],
      price: 12.5,
      sizes: ['One Size'],
      colors: ['Black', 'Khaki', 'White'],
      stock: 8,
      sku: 'CAP-BASE-001',
      printTypes: ['Embroidery'],
    },
    {
      name: 'Snapback Cap',
      description: 'Flat-brim snapback with structured crown, embroidery-ready front panel.',
      category: categoryBySlug['caps']._id,
      images: ['/uploads/seed/cap-snapback.jpg'],
      price: 14.99,
      sizes: ['One Size'],
      colors: ['Charcoal', 'Black'],
      stock: 55,
      sku: 'CAP-SNAPBACK-001',
      printTypes: ['Embroidery'],
    },
    {
      name: 'Bucket Hat',
      description: 'Cotton twill bucket hat, unisex fit, embroidered or printed eyelet panel.',
      category: categoryBySlug['caps']._id,
      images: ['/uploads/seed/cap-bucket.jpg'],
      price: 13.99,
      sizes: ['S/M', 'L/XL'],
      colors: ['Olive', 'Black', 'Khaki'],
      stock: 30,
      sku: 'CAP-BUCKET-001',
      printTypes: ['Embroidery', 'Screen Printing'],
    },

    // Mugs
    {
      name: 'Ceramic Sublimation Mug',
      description: '11oz white ceramic mug, dishwasher safe.',
      category: categoryBySlug['mugs']._id,
      images: ['/uploads/seed/mug.jpg'],
      price: 9.99,
      sizes: ['11oz'],
      colors: ['White'],
      stock: 200,
      sku: 'MUG-CERAMIC-001',
      printTypes: ['Sublimation'],
    },
    {
      name: 'Travel Mug',
      description: 'Insulated 12oz travel mug with spill-proof lid, laser/UV printable.',
      category: categoryBySlug['mugs']._id,
      images: ['/uploads/seed/mug-travel.jpg'],
      price: 16.99,
      sizes: ['12oz'],
      colors: ['White', 'Black'],
      stock: 70,
      sku: 'MUG-TRAVEL-001',
      printTypes: ['UV Printing', 'Sublimation'],
    },
    {
      name: 'Espresso Cup',
      description: '3oz ceramic espresso cup with saucer, sublimation-ready glaze.',
      category: categoryBySlug['mugs']._id,
      images: ['/uploads/seed/mug-espresso.jpg'],
      price: 7.5,
      sizes: ['3oz'],
      colors: ['White'],
      stock: 150,
      sku: 'MUG-ESPRESSO-001',
      printTypes: ['Sublimation'],
    },

    // Bottles
    {
      name: 'Stainless Steel Bottle',
      description: 'Insulated 750ml bottle with UV-printed wraparound art.',
      category: categoryBySlug['bottles']._id,
      images: ['/uploads/seed/bottle.jpg'],
      price: 19.99,
      sizes: ['750ml'],
      colors: ['Black', 'Silver'],
      stock: 45,
      sku: 'BOTTLE-STEEL-001',
      printTypes: ['UV Printing'],
    },
    {
      name: 'Sports Water Bottle',
      description: 'Lightweight BPA-free 1L sports bottle with flip-top cap.',
      category: categoryBySlug['bottles']._id,
      images: ['/uploads/seed/bottle-sports.jpg'],
      price: 12.99,
      sizes: ['1L'],
      colors: ['Clear', 'Blue'],
      stock: 85,
      sku: 'BOTTLE-SPORTS-001',
      printTypes: ['UV Printing', 'Screen Printing'],
    },
    {
      name: 'Glass Bottle',
      description: 'Reusable 500ml glass bottle with cork stopper, etched or UV-printed art.',
      category: categoryBySlug['bottles']._id,
      images: ['/uploads/seed/bottle-glass.jpg'],
      price: 15.99,
      sizes: ['500ml'],
      colors: ['Clear'],
      stock: 50,
      sku: 'BOTTLE-GLASS-001',
      printTypes: ['UV Printing'],
    },

    // Tote Bags
    {
      name: 'Canvas Tote Bag',
      description: 'Heavy-duty canvas tote, screen printable.',
      category: categoryBySlug['tote-bags']._id,
      images: ['/uploads/seed/totebag.jpg'],
      price: 11.5,
      sizes: ['One Size'],
      colors: ['Natural', 'Black'],
      stock: 5,
      sku: 'TOTE-CANVAS-001',
      printTypes: ['Screen Printing', 'DTF Printing'],
    },
    {
      name: 'Drawstring Bag',
      description: 'Lightweight cotton drawstring bag, compact and screen printable.',
      category: categoryBySlug['tote-bags']._id,
      images: ['/uploads/seed/tote-drawstring.jpg'],
      price: 8.99,
      sizes: ['One Size'],
      colors: ['Natural', 'Black'],
      stock: 100,
      sku: 'TOTE-DRAWSTRING-001',
      printTypes: ['Screen Printing'],
    },
    {
      name: 'Zippered Tote Bag',
      description: 'Structured canvas tote with zip closure and interior pocket.',
      category: categoryBySlug['tote-bags']._id,
      images: ['/uploads/seed/tote-zippered.jpg'],
      price: 15.99,
      sizes: ['One Size'],
      colors: ['Black', 'Natural'],
      stock: 25,
      sku: 'TOTE-ZIPPERED-001',
      printTypes: ['Screen Printing', 'DTF Printing'],
    },

    // Stickers
    {
      name: 'Die-Cut Vinyl Sticker Pack',
      description: 'Weatherproof vinyl stickers, custom shapes.',
      category: categoryBySlug['stickers']._id,
      images: ['/uploads/seed/stickers.jpg'],
      price: 4.99,
      sizes: ['3in', '5in'],
      colors: ['Full Color'],
      stock: 300,
      sku: 'STICKER-VINYL-001',
      printTypes: ['UV Printing'],
    },
    {
      name: 'Holographic Sticker Sheet',
      description: 'Full-sheet holographic vinyl stickers, eye-catching rainbow finish.',
      category: categoryBySlug['stickers']._id,
      images: ['/uploads/seed/sticker-sheet.jpg'],
      price: 6.99,
      sizes: ['A5 sheet'],
      colors: ['Holographic'],
      stock: 180,
      sku: 'STICKER-HOLO-001',
      printTypes: ['UV Printing'],
    },
    {
      name: 'Mini Sticker Pack',
      description: 'Small-format die-cut stickers, perfect for laptops and bottles.',
      category: categoryBySlug['stickers']._id,
      images: ['/uploads/seed/sticker-mini.jpg'],
      price: 3.5,
      sizes: ['2in'],
      colors: ['Full Color'],
      stock: 250,
      sku: 'STICKER-MINI-001',
      printTypes: ['UV Printing'],
    },
  ];
}

async function seed() {
  await connectDB();

  console.log('[seed] clearing existing demo collections...');
  await Promise.all([
    User.deleteMany({}),
    Category.deleteMany({}),
    Product.deleteMany({}),
    Cart.deleteMany({}),
    Order.deleteMany({}),
    Payment.deleteMany({}),
    Shipment.deleteMany({}),
  ]);

  console.log('[seed] creating demo users...');
  await User.create([
    { name: 'Admin User', email: 'admin@merchstore.com', password: 'Admin@12345', role: 'admin' },
    { name: 'Demo Customer', email: 'customer@merchstore.com', password: 'Customer@12345', role: 'customer' },
  ]);

  console.log('[seed] creating categories...');
  const categories = await Category.create(CATEGORIES);
  const categoryBySlug = Object.fromEntries(categories.map((c) => [c.slug, c]));

  console.log('[seed] creating products...');
  await Product.create(productsFor(categoryBySlug));

  console.log('[seed] done.');
  console.log('  Admin login:    admin@merchstore.com / Admin@12345');
  console.log('  Customer login: customer@merchstore.com / Customer@12345');

  await mongoose.connection.close();
  process.exit(0);
}

seed().catch((err) => {
  console.error('[seed] failed', err);
  process.exit(1);
});
