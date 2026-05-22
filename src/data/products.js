// Database of dynamically generated products to populate 10 items per category

const categoryTemplates = {
  'fruits-vegetables': {
    brands: ["Farm Fresh", "Nature's Basket", "Local Organic", "GreenGrocer"],
    items: [
      { name: "Fresh Red Apples", price: 180, oldPrice: 200, unit: "1 kg", image: "https://images.unsplash.com/photo-1560806887-1e4cd0b6fac6?auto=format&fit=crop&w=400" },
      { name: "Organic Onions", price: 45, unit: "1 kg", image: "https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=400" },
      { name: "Farm Potatoes", price: 35, unit: "1 kg", image: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=400" },
      { name: "Fresh Tomatoes", price: 60, oldPrice: 75, unit: "1 kg", image: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=400" },
      { name: "Green Spinach", price: 25, unit: "1 bunch", image: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=400" },
      { name: "Carrots", price: 50, unit: "500 g", image: "https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?auto=format&fit=crop&w=400" },
      { name: "Bananas (Robusta)", price: 65, unit: "1 Dozen", image: "https://images.unsplash.com/photo-1571501474524-025d2b1f8510?auto=format&fit=crop&w=400" },
      { name: "Green Cabbage", price: 40, unit: "1 pc", image: "https://images.unsplash.com/photo-1596265371388-43edefafea1a?auto=format&fit=crop&w=400" },
      { name: "Lemon", price: 30, unit: "250 g", image: "https://images.unsplash.com/photo-1590502593747-422e15fb3da0?auto=format&fit=crop&w=400" },
      { name: "Green Chillies", price: 15, unit: "100 g", image: "https://images.unsplash.com/photo-1589133405788-b2cfc1b8221b?auto=format&fit=crop&w=400" }
    ]
  },
  'grocery-kirana': {
    brands: ["India Gate", "Tata Sampann", "Everest", "Fortune", "Aashirvaad"],
    items: [
      { name: "Basmati Rice Premium", price: 650, oldPrice: 700, unit: "5 kg", image: "https://images.unsplash.com/photo-1595082570889-7cfdb22f98e6?auto=format&fit=crop&w=400" },
      { name: "Unpolished Toor Dal", price: 150, unit: "1 kg", image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=400" },
      { name: "Turmeric Powder (Haldi)", price: 45, unit: "200 g", image: "https://images.unsplash.com/photo-1595166258079-6617a2fb0d5a?auto=format&fit=crop&w=400" },
      { name: "Cumin Seeds (Jeera)", price: 85, unit: "100 g", image: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400" },
      { name: "Chakki Fresh Atta", price: 220, oldPrice: 250, unit: "5 kg", image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=400" },
      { name: "Refined Sunflower Oil", price: 145, unit: "1 Liter", image: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=400" },
      { name: "Crystal Sugar", price: 42, unit: "1 kg", image: "https://images.unsplash.com/photo-1622484211148-7132a0db3621?auto=format&fit=crop&w=400" },
      { name: "Moong Dal", price: 110, unit: "500 g", image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=400" },
      { name: "Coriander Powder", price: 35, unit: "100 g", image: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400" },
      { name: "Mustard Oil", price: 165, unit: "1 Liter", image: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=400" }
    ]
  },
  'snacks-namkeen': {
    brands: ["Haldiram's", "Balaji", "Lays", "Kurkure", "Britannia"],
    items: [
      { name: "Bhujia Sev", price: 90, unit: "400 g", image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=400" },
      { name: "Salted Peanuts", price: 45, unit: "200 g", image: "https://images.unsplash.com/photo-1596767679802-1ad8b2f90a9b?auto=format&fit=crop&w=400" },
      { name: "Aloo Bhujia Mini", price: 10, unit: "50 g", image: "https://images.unsplash.com/photo-1618165181779-114704c35fb1?auto=format&fit=crop&w=400" },
      { name: "Potato Chips - Classic", price: 20, unit: "50 g", image: "https://images.unsplash.com/photo-1566478989037-eccc1724edfd?auto=format&fit=crop&w=400" },
      { name: "Masala Kurkure", price: 20, unit: "90 g", image: "https://images.unsplash.com/photo-1606851185566-4fe4870f44bc?auto=format&fit=crop&w=400" },
      { name: "Diet Chivda mixture", price: 120, unit: "500 g", image: "https://images.unsplash.com/photo-1599490659213-e2b9527bd087?auto=format&fit=crop&w=400" },
      { name: "Digestive Biscuits", price: 65, unit: "250 g", image: "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=400" },
      { name: "Khatta Meetha", price: 55, unit: "200 g", image: "https://images.unsplash.com/photo-1599490659213-e2b9527bd087?auto=format&fit=crop&w=400" },
      { name: "Butter Cookies", price: 30, unit: "150 g", image: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=400" },
      { name: "Cheese Balls", price: 40, unit: "100 g", image: "https://images.unsplash.com/photo-1518381861057-0ae09c6cd796?auto=format&fit=crop&w=400" }
    ]
  },
  'beverages': {
    brands: ["Brooke Bond", "Nescafe", "Coca Cola", "Real", "Tropicana"],
    items: [
      { name: "Taj Mahal Tea", price: 320, oldPrice: 350, unit: "500 g", image: "https://images.unsplash.com/photo-1576092762791-dd9e2220abd4?auto=format&fit=crop&w=400" },
      { name: "Instant Coffee", price: 210, unit: "100 g", image: "https://images.unsplash.com/photo-1559525839-b184a4d698c7?auto=format&fit=crop&w=400" },
      { name: "Mixed Fruit Juice", price: 110, unit: "1 Liter", image: "https://images.unsplash.com/photo-1622597467836-f38240662c8c?auto=format&fit=crop&w=400" },
      { name: "Green Tea Bags", price: 145, unit: "25 Bags", image: "https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?auto=format&fit=crop&w=400" },
      { name: "Orange Juice", price: 95, unit: "1 Liter", image: "https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?auto=format&fit=crop&w=400" },
      { name: "Cold Drink Cola", price: 40, unit: "750 ml", image: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=400" },
      { name: "Lemonade Soda", price: 35, unit: "500 ml", image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=400" },
      { name: "Almond Health Drink", price: 260, unit: "500 g", image: "https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=400" },
      { name: "Sparkling Water", price: 20, unit: "1 Liter", image: "https://images.unsplash.com/photo-1560023907-5f339617ea30?auto=format&fit=crop&w=400" },
      { name: "Mango Drink", price: 65, unit: "1.2 Liters", image: "https://images.unsplash.com/photo-1622597467836-f38240662c8c?auto=format&fit=crop&w=400" }
    ]
  },
  'dairy-products': {
    brands: ["Amul", "Mother Dairy", "Gowardhan", "Nestle"],
    items: [
      { name: "Pure Cow Ghee", price: 540, oldPrice: 580, unit: "1 Liter", image: "https://images.unsplash.com/photo-1628088062854-d1870b4553da?auto=format&fit=crop&w=400" },
      { name: "Probiotic Curd", price: 35, unit: "400 g", image: "https://images.unsplash.com/photo-1616212170363-22f3ed0f04c7?auto=format&fit=crop&w=400" },
      { name: "Fresh Paneer", price: 80, unit: "200 g", image: "https://images.unsplash.com/photo-1631452180519-c014fe946cea?auto=format&fit=crop&w=400" },
      { name: "Toned Milk", price: 32, unit: "500 ml", image: "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=400" },
      { name: "Butter Slab", price: 55, unit: "100 g", image: "https://images.unsplash.com/photo-1589134762031-8afcfa04eec4?auto=format&fit=crop&w=400" },
      { name: "Cheese Slices", price: 130, unit: "200 g", image: "https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?auto=format&fit=crop&w=400" },
      { name: "Lassi Standard", price: 20, unit: "200 ml", image: "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=400" },
      { name: "Flavored Yogurt", price: 30, unit: "100 g", image: "https://images.unsplash.com/photo-1616212170363-22f3ed0f04c7?auto=format&fit=crop&w=400" },
      { name: "Condensed Milk", price: 115, unit: "400 g", image: "https://images.unsplash.com/photo-1589134762031-8afcfa04eec4?auto=format&fit=crop&w=400" },
      { name: "Milk Powder", price: 190, unit: "500 g", image: "https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?auto=format&fit=crop&w=400" }
    ]
  },
  'baby-products': {
    brands: ["Pampers", "Johnson's", "Himalaya", "MamyPoko"],
    items: [
      { name: "Baby Diapers - Large", price: 550, unit: "30 Pieces", image: "https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=400" },
      { name: "Baby Soap Gently", price: 65, unit: "75 g", image: "https://images.unsplash.com/photo-1584820927508-eaae075db3c9?auto=format&fit=crop&w=400" },
      { name: "Baby Powder", price: 140, unit: "200 g", image: "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=400" },
      { name: "Wipes with Aloe", price: 99, unit: "72 Wipes", image: "https://images.unsplash.com/photo-1584820927498-cafe2c1c6e14?auto=format&fit=crop&w=400" },
      { name: "Baby Oil", price: 120, unit: "100 ml", image: "https://images.unsplash.com/photo-1615397323351-f0a1eaacdeeb?auto=format&fit=crop&w=400" },
      { name: "No Tears Shampoo", price: 180, unit: "200 ml", image: "https://images.unsplash.com/photo-1584820927508-eaae075db3c9?auto=format&fit=crop&w=400" },
      { name: "Diaper Rash Cream", price: 150, unit: "50 g", image: "https://images.unsplash.com/photo-1615397323351-f0a1eaacdeeb?auto=format&fit=crop&w=400" },
      { name: "Baby Cereal Food", price: 290, unit: "300 g", image: "https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=400" },
      { name: "Milk Bottle 250ml", price: 250, unit: "1 pc", image: "https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=400" },
      { name: "Soft Baby Towel", price: 320, unit: "1 pc", image: "https://images.unsplash.com/photo-1584820927508-eaae075db3c9?auto=format&fit=crop&w=400" }
    ]
  },
  'cleaning-supplies': {
    brands: ["Surf Excel", "Vim", "Colin", "Harpic", "Lizol"],
    items: [
      { name: "Dishwash Gel Lemon", price: 120, oldPrice: 135, unit: "500 ml", image: "https://images.unsplash.com/photo-1584820927498-cafe2c1c6e14?auto=format&fit=crop&w=400" },
      { name: "Floor Cleaner Liquid", price: 165, unit: "1 Liter", image: "https://images.unsplash.com/photo-1584820927498-cafe2c1c6e14?auto=format&fit=crop&w=400" },
      { name: "Toilet Cleaner", price: 95, unit: "500 ml", image: "https://images.unsplash.com/photo-1584820927508-eaae075db3c9?auto=format&fit=crop&w=400" },
      { name: "Glass Cleaner Spray", price: 85, unit: "500 ml", image: "https://images.unsplash.com/photo-1584820927498-cafe2c1c6e14?auto=format&fit=crop&w=400" },
      { name: "Detergent Powder Matic", price: 240, oldPrice: 280, unit: "1 kg", image: "https://images.unsplash.com/photo-1584820927508-eaae075db3c9?auto=format&fit=crop&w=400" },
      { name: "Scrub Pad", price: 20, unit: "Set of 2", image: "https://images.unsplash.com/photo-1584820927498-cafe2c1c6e14?auto=format&fit=crop&w=400" },
      { name: "Washing Bar", price: 15, unit: "150 g", image: "https://images.unsplash.com/photo-1584820927508-eaae075db3c9?auto=format&fit=crop&w=400" },
      { name: "Liquid Detergent", price: 350, unit: "2 Liters", image: "https://images.unsplash.com/photo-1584820927498-cafe2c1c6e14?auto=format&fit=crop&w=400" },
      { name: "Fabric Softener", price: 190, unit: "1 Liter", image: "https://images.unsplash.com/photo-1584820927508-eaae075db3c9?auto=format&fit=crop&w=400" },
      { name: "Drain Cleaner", price: 45, unit: "50 g", image: "https://images.unsplash.com/photo-1584820927498-cafe2c1c6e14?auto=format&fit=crop&w=400" }
    ]
  },
  'personal-care': {
    brands: ["Dove", "Nivea", "Gillette", "Colgate", "Pears"],
    items: [
      { name: "Glycerin Bathing Bar", price: 55, unit: "125 g", image: "https://images.unsplash.com/photo-1629363447545-0d046f41e57c?auto=format&fit=crop&w=400" },
      { name: "Shampoo Anti-Dandruff", price: 185, unit: "180 ml", image: "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=400" },
      { name: "Hair Conditioner", price: 190, unit: "180 ml", image: "https://images.unsplash.com/photo-1629363447545-0d046f41e57c?auto=format&fit=crop&w=400" },
      { name: "Body Wash Natural", price: 240, oldPrice: 260, unit: "250 ml", image: "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=400" },
      { name: "Face Wash Pimple Clear", price: 110, unit: "100 g", image: "https://images.unsplash.com/photo-1621607512214-68297480165e?auto=format&fit=crop&w=400" },
      { name: "Handwash Liquid Pump", price: 99, unit: "200 ml", image: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=400" },
      { name: "Deodorant Spray Men", price: 199, unit: "150 ml", image: "https://images.unsplash.com/photo-1621607512214-68297480165e?auto=format&fit=crop&w=400" },
      { name: "Roll On Women", price: 160, unit: "50 ml", image: "https://images.unsplash.com/photo-1629363447545-0d046f41e57c?auto=format&fit=crop&w=400" },
      { name: "Hair Oil Almond", price: 155, unit: "200 ml", image: "https://images.unsplash.com/photo-1615397323351-f0a1eaacdeeb?auto=format&fit=crop&w=400" },
      { name: "Talcum Powder Fresh", price: 125, unit: "300 g", image: "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=400" }
    ]
  }
};

// Generic categories fallback definition
const genericCategories = [
  'ready-to-cook', 'ready-to-eat', 'household-essentials', 'feminine-care', 
  'health-medicines', 'stationery', 'skin-care', 'oral-care', 
  'mens-grooming', 'creams-lotions', 'crockery-kitchenware'
];

genericCategories.forEach(cat => {
  categoryTemplates[cat] = {
    brands: ["Mandesh Core", "Essentials Pro", "HomeCare", "Local Match"],
    items: Array.from({length: 10}, (_, i) => ({
      name: `${cat.split('-').join(' ').toUpperCase()} Product ${i + 1}`,
      price: Math.floor(Math.random() * (500 - 20) + 20),
       unit: "1 pc",
      image: "https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=400"
    }))
  };
});

function buildProducts() {
  const generatedProducts = [];
  let idTracker = 1;

  Object.keys(categoryTemplates).forEach(catId => {
    const { brands, items } = categoryTemplates[catId];
    
    items.forEach((item, index) => {
      generatedProducts.push({
        id: `p${idTracker++}`,
        categoryId: catId,
        name: item.name,
        brand: brands[index % brands.length],
        price: item.price,
        oldPrice: item.oldPrice || null,
        rating: (Math.random() * (5 - 4) + 4).toFixed(1), // Random rating between 4.0 and 5.0
        unit: item.unit || "1 pc",
        image: item.image,
        badge: index === 0 ? "Bestseller" : null // First item is bestseller
      });
    });
  });
  
  return generatedProducts;
}

export const products = buildProducts();
