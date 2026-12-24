// Browser-side restaurant engine. UK 2026 rules. Money in pence.
// Same domain model as Claude's restaurant.ts, browser-compatible.
export const DISTRICTS = {
  'Soho':        { rent: 566700, base: 85, postcode: 'W1D' },
  'Camden Town': { rent: 320000, base: 65, postcode: 'NW1' },
  'Brixton':     { rent: 200000, base: 52, postcode: 'SW9' }
};
export const SUPPLIERS = {
  'Dawn Market':         { lead: 1, min: 2000 },
  'Hartley Butchers':    { lead: 1, min: 4000 },
  'Northgate Wholesale': { lead: 2, min: 4000 }
};
export const ITEMS = {
  mince:  ['Beef mince (g)',  'Hartley Butchers',    960, 1000],
  chicken:['Chicken (g)',     'Hartley Butchers',    745, 1000],
  cheddar:['Cheddar (g)',     'Hartley Butchers',    700, 1000],
  tomato: ['Tomatoes (g)',    'Dawn Market',         215, 1000],
  potato: ['Potatoes (g)',    'Dawn Market',          78, 1000],
  onion:  ['Onions (g)',      'Dawn Market',          92, 1000],
  lettuce:['Lettuce (10ths)', 'Dawn Market',          60,   10],
  rice:   ['Rice (g)',        'Northgate Wholesale', 150, 1000],
  pasta:  ['Pasta (g)',       'Northgate Wholesale', 160, 1000],
  oil:    ['Oil (ml)',        'Northgate Wholesale', 720, 1000],
  bun:    ['Buns and rolls',  'Northgate Wholesale',  30,    1],
  sauce:  ['Sauces (plates)', 'Northgate Wholesale',  35,    1],
  drink:  ['Soft drinks',     'Northgate Wholesale',  60,    1]
};
export const DISHES = [
  { name:'Burger and chips',       price:1100, share:0.40, use:{mince:150,bun:1,cheddar:30,lettuce:2,tomato:40,potato:250,oil:30,sauce:1} },
  { name:'Chicken and rice',       price:1050, share:0.35, use:{chicken:220,rice:100,onion:60,tomato:80,oil:20,sauce:1} },
  { name:'Tomato pasta and bread', price:900,  share:0.25, use:{pasta:120,tomato:200,onion:50,cheddar:20,oil:15,bun:1,sauce:1} }
];
export const DRINK_PRICE = 250;

export const INGREDIENTS = [
  ['ING_001','All-purpose / plain flour','Baking & Grains','100g',0.13,'dry',180,0.02,'carb'],
  ['ING_002','Self-raising flour','Baking & Grains','100g',0.06,'dry',180,0.02,'carb'],
  ['ING_003','Strong bread flour','Baking & Grains','100g',0.15,'dry',180,0.02,'carb'],
  ['ING_004','Tipo 00 pizza flour','Baking & Grains','100g',0.24,'dry',180,0.02,'carb'],
  ['ING_005','Rolled oats','Baking & Grains','100g',0.16,'dry',240,0.02,'carb'],
  ['ING_006','Dry spaghetti / linguine','Baking & Grains','100g',0.18,'dry',365,0.01,'carb'],
  ['ING_007','Penne / rigatoni / fusilli','Baking & Grains','100g',0.19,'dry',365,0.01,'carb'],
  ['ING_008','Fresh egg pasta / tagliatelle','Noodles & Pasta','100g',0.55,'chilled',7,0.03,'carb'],
  ['ING_009','Basmati rice','Baking & Grains','100g',0.25,'dry',365,0.02,'carb'],
  ['ING_010','Short-grain / sushi rice','Baking & Grains','100g',0.23,'dry',365,0.02,'carb'],
  ['ING_011','Arborio / risotto rice','Baking & Grains','100g',0.34,'dry',365,0.02,'carb'],
  ['ING_012','Bomba / paella rice','Baking & Grains','100g',0.75,'dry',365,0.02,'carb'],
  ['ING_013','Fresh ramen noodles','Noodles & Pasta','100g',0.6,'chilled',6,0.03,'carb'],
  ['ING_014','Rice noodles (pad thai / pho)','Noodles & Pasta','100g',0.6,'dry',365,0.02,'carb'],
  ['ING_015','Couscous','Baking & Grains','100g',0.28,'dry',300,0.02,'carb'],
  ['ING_016','Polenta / cornmeal','Baking & Grains','100g',0.3,'dry',300,0.02,'carb'],
  ['ING_017','Panko breadcrumbs','Baking & Grains','100g',0.42,'dry',240,0.03,'carb'],
  ['ING_018','Baking powder / yeast','Baking & Grains','100g',0.95,'dry',180,0.02,'leaven'],
  ['ING_019','White sliced bread','Bakery','100g',0.17,'ambient',5,0.08,'carb'],
  ['ING_020','Wholemeal bread','Bakery','100g',0.19,'ambient',5,0.08,'carb'],
  ['ING_021','Sourdough loaf','Bakery','100g',0.69,'ambient',4,0.1,'carb'],
  ['ING_022','Burger buns / brioche rolls','Bakery','each',0.22,'ambient',5,0.06,'carb'],
  ['ING_023','Flour tortillas / wraps','Bakery','each',0.2,'ambient',14,0.04,'carb'],
  ['ING_024','Pita / flatbread','Bakery','each',0.24,'ambient',7,0.05,'carb'],
  ['ING_025','Croissant / pastry base','Bakery','each',0.75,'ambient',2,0.12,'carb'],
  ['ING_026','Whole milk','Dairy & Eggs','100ml',0.13,'chilled',7,0.03,'fat'],
  ['ING_027','Semi-skimmed milk','Dairy & Eggs','100ml',0.11,'chilled',7,0.03,'fat'],
  ['ING_028','Oat milk (barista/alt)','Dairy & Eggs','100ml',0.18,'chilled',10,0.03,'fat'],
  ['ING_029','Unsalted/salted butter','Dairy & Eggs','100g',0.9,'chilled',45,0.02,'fat'],
  ['ING_030','Double / heavy cream','Dairy & Eggs','100ml',0.53,'chilled',7,0.04,'fat'],
  ['ING_031','Creme fraiche / sour cream','Dairy & Eggs','100g',0.65,'chilled',10,0.04,'acid'],
  ['ING_032','Mature cheddar cheese','Dairy & Eggs','100g',0.95,'chilled',30,0.03,'protein'],
  ['ING_033','Mozzarella cheese','Dairy & Eggs','100g',1.27,'chilled',14,0.04,'protein'],
  ['ING_034','Parmesan / Grana Padano','Dairy & Eggs','100g',2.3,'chilled',60,0.03,'umami'],
  ['ING_035','Feta cheese','Dairy & Eggs','100g',1.28,'chilled',21,0.04,'protein'],
  ['ING_036','Goat cheese / chevre','Dairy & Eggs','100g',1.85,'chilled',14,0.05,'protein'],
  ['ING_037','Greek / natural yogurt','Dairy & Eggs','100g',0.45,'chilled',14,0.03,'acid'],
  ['ING_038','Free-range eggs','Dairy & Eggs','each',0.33,'chilled',21,0.04,'protein'],
  ['ING_039','Whole chicken','Poultry','100g',0.41,'chilled',4,0.22,'protein'],
  ['ING_040','Chicken breast (boneless)','Poultry','100g',0.85,'chilled',4,0.08,'protein'],
  ['ING_041','Chicken thighs (boneless)','Poultry','100g',0.6,'chilled',4,0.1,'protein'],
  ['ING_042','Chicken wings','Poultry','100g',0.48,'chilled',4,0.14,'protein'],
  ['ING_043','Turkey breast / mince','Poultry','100g',1.3,'chilled',4,0.06,'protein'],
  ['ING_044','Duck breast','Poultry','100g',2.65,'chilled',5,0.15,'protein'],
  ['ING_045','Beef mince (15-20% fat)','Beef','100g',0.96,'chilled',3,0.06,'protein'],
  ['ING_046','Beef chuck / brisket / stewing','Beef','100g',1.65,'chilled',5,0.12,'protein'],
  ['ING_047','Beef sirloin / ribeye steak','Beef','100g',3.2,'chilled',5,0.1,'protein'],
  ['ING_048','Lamb shoulder / chops / leg','Lamb','100g',1.92,'chilled',5,0.14,'protein'],
  ['ING_049','Pork loin / shoulder / mince','Pork','100g',0.78,'chilled',4,0.08,'protein'],
  ['ING_050','Pork belly','Pork','100g',1.0,'chilled',5,0.12,'protein'],
  ['ING_051','Smoked/unsmoked bacon','Pork','100g',1.09,'chilled',7,0.05,'umami'],
  ['ING_052','Pork sausages','Pork','100g',0.68,'chilled',5,0.03,'protein'],
  ['ING_053','Chorizo / pancetta / guanciale','Cured Meat','100g',1.75,'chilled',21,0.05,'umami'],
  ['ING_054','Fresh salmon fillet','Seafood','100g',2.08,'chilled',3,0.1,'protein'],
  ['ING_055','Cod / haddock fillet','Seafood','100g',2.3,'chilled',3,0.1,'protein'],
  ['ING_056','Smoked salmon','Seafood','100g',3.63,'chilled',7,0.04,'protein'],
  ['ING_057','Canned tuna (drained)','Seafood','100g',0.71,'dry',730,0.02,'protein'],
  ['ING_058','Raw king prawns / shrimp','Seafood','100g',2.16,'frozen',180,0.15,'protein'],
  ['ING_059','Mussels','Seafood','100g',0.88,'chilled',2,0.25,'protein'],
  ['ING_060','Squid / calamari rings','Seafood','100g',1.45,'frozen',180,0.12,'protein'],
  ['ING_061','Firm tofu','Plant Protein','100g',0.37,'chilled',10,0.05,'protein'],
  ['ING_062','Tempeh','Plant Protein','100g',0.78,'chilled',14,0.03,'protein'],
  ['ING_063','Chickpeas (canned/cooked)','Legumes','100g',0.22,'dry',730,0.02,'protein'],
  ['ING_064','Black / kidney beans','Legumes','100g',0.23,'dry',730,0.02,'protein'],
  ['ING_065','Red / brown lentils','Legumes','100g',0.26,'dry',365,0.02,'protein'],
  ['ING_066','Floury / white potatoes','Produce','100g',0.11,'ambient',21,0.12,'carb'],
  ['ING_067','Sweet potatoes','Produce','100g',0.15,'ambient',21,0.12,'carb'],
  ['ING_068','Yellow / red onions','Produce','100g',0.2,'ambient',30,0.1,'veg'],
  ['ING_069','Carrots','Produce','100g',0.15,'chilled',21,0.12,'veg'],
  ['ING_070','Garlic','Produce','100g',0.85,'ambient',60,0.15,'spice'],
  ['ING_071','Fresh ginger','Produce','100g',0.73,'chilled',21,0.15,'spice'],
  ['ING_072','Fresh tomatoes','Produce','100g',0.55,'ambient',6,0.08,'acid'],
  ['ING_073','Tinned chopped tomatoes','Pantry','100g',0.16,'dry',730,0.01,'acid'],
  ['ING_074','Bell peppers','Produce','100g',0.51,'chilled',8,0.14,'veg'],
  ['ING_075','Broccoli','Produce','100g',0.28,'chilled',6,0.18,'veg'],
  ['ING_076','Baby spinach','Produce','100g',0.55,'chilled',4,0.1,'veg'],
  ['ING_077','Salad leaves / lettuce','Produce','100g',0.33,'chilled',5,0.12,'veg'],
  ['ING_078','Cucumber','Produce','100g',0.26,'chilled',7,0.08,'veg'],
  ['ING_079','Chestnut / button mushrooms','Produce','100g',0.54,'chilled',5,0.1,'umami'],
  ['ING_080','Avocado','Produce','each',1.15,'ambient',4,0.22,'fat'],
  ['ING_081','Lemon / lime','Produce','each',0.37,'ambient',14,0.08,'acid'],
  ['ING_082','Spring onions / scallions','Produce','100g',0.58,'chilled',6,0.12,'veg'],
  ['ING_083','Fresh herbs (coriander/basil/parsley)','Produce','100g',0.82,'chilled',5,0.18,'veg'],
  ['ING_084','Fresh chillies','Produce','100g',0.92,'chilled',7,0.1,'spice'],
  ['ING_085','Extra virgin olive oil','Oils & Condiments','100ml',1.05,'ambient',365,0.01,'fat'],
  ['ING_086','Rapeseed / vegetable oil','Oils & Condiments','100ml',0.55,'ambient',365,0.01,'fat'],
  ['ING_087','Toasted sesame oil','Oils & Condiments','100ml',2.0,'ambient',240,0.01,'fat'],
  ['ING_088','Soy sauce','Oils & Condiments','100ml',0.54,'ambient',365,0.01,'umami'],
  ['ING_089','Fish sauce','Oils & Condiments','100ml',0.83,'ambient',365,0.01,'umami'],
  ['ING_090','Mayonnaise','Oils & Condiments','100g',0.53,'chilled',90,0.02,'fat'],
  ['ING_091','Gochujang / chilli paste','Oils & Condiments','100g',1.15,'chilled',180,0.02,'umami'],
  ['ING_092','Kimchi','Pantry','100g',1.8,'chilled',30,0.03,'acid'],
  ['ING_093','Tomato paste / puree','Pantry','100g',0.48,'dry',365,0.02,'umami'],
  ['ING_094','Coconut milk (tinned)','Pantry','100ml',0.34,'dry',540,0.02,'fat'],
  ['ING_095','Stock (chicken/veg/beef)','Pantry','100ml',0.25,'dry',365,0.02,'umami'],
  ['ING_096','White/brown sugar','Pantry','100g',0.13,'dry',730,0.01,'sweet'],
  ['ING_097','Sea salt','Pantry','100g',0.11,'dry',999,0.01,'seasoning'],
  ['ING_098','Black pepper','Pantry','100g',1.33,'dry',365,0.01,'spice'],
  ['ING_099','Smoked paprika / cumin / curry spice','Pantry','100g',1.22,'dry',365,0.02,'spice'],
  ['ING_100','Roasted peanuts / sesame seeds','Pantry','100g',1.08,'dry',180,0.03,'fat']
].map(([id,name,category,unit,priceGBP,storage,shelfDays,trimLoss,role])=>({id,name,category,unit,priceGBP,storage,shelfDays,trimLoss,role}));

export const RECIPES = [
  ['REC_001','Classic Cheeseburger','American/Pub','hot_dine_or_takeaway',2.18,[['ING_022',1],['ING_045',150],['ING_032',30],['ING_077',20],['ING_072',30]]],
  ['REC_002','Full English Breakfast','British','hot_dine_or_takeaway',2.71,[['ING_052',100],['ING_051',60],['ING_038',2],['ING_079',50],['ING_072',50],['ING_019',100]]],
  ['REC_003','Fish & Chips','British','hot_takeaway',4.94,[['ING_055',180],['ING_066',200],['ING_001',50],['ING_086',60],['ING_081',0.5]]],
  ['REC_004','Spaghetti Carbonara-Style','Italian','hot_dine_or_takeaway',2.43,[['ING_006',100],['ING_053',50],['ING_038',2],['ING_034',30],['ING_098',2]]],
  ['REC_005','Margherita Pizza','Italian','hot_takeaway',1.92,[['ING_004',150],['ING_073',80],['ING_033',100],['ING_085',15]]],
  ['REC_006','Chicken Tikka / Cream Curry','South Asian','hot_dine_or_takeaway',2.23,[['ING_040',150],['ING_037',60],['ING_073',100],['ING_068',60],['ING_070',10],['ING_071',10],['ING_009',100]]],
  ['REC_007','Egg Fried Rice','East Asian','hot_takeaway',1.28,[['ING_010',120],['ING_038',2],['ING_082',20],['ING_088',15],['ING_087',5],['ING_069',30]]],
  ['REC_008','Shoyu/Miso Ramen Bowl','East Asian','hot_dine_or_takeaway',2.67,[['ING_013',120],['ING_050',80],['ING_038',1],['ING_082',15],['ING_088',20],['ING_095',250]]],
  ['REC_009','Pad Thai Style Noodles','Southeast Asian','hot_takeaway',3.26,[['ING_014',120],['ING_058',80],['ING_038',1],['ING_089',10],['ING_100',20],['ING_081',0.5]]],
  ['REC_010','Kimchi Pork Rice Bowl','Korean','hot_takeaway',2.97,[['ING_010',120],['ING_049',120],['ING_092',70],['ING_091',15],['ING_038',1]]],
  ['REC_011','Steak & Chips','British/Steakhouse','hot_dine_or_takeaway',6.91,[['ING_047',200],['ING_066',200],['ING_029',20],['ING_085',10]]],
  ['REC_012','Sourdough Avocado Toast & Egg','Cafe/Brunch','hot_dine_or_takeaway',2.59,[['ING_021',100],['ING_080',1],['ING_038',2],['ING_081',0.25]]],
  ['REC_013','Tuna Mayo Sandwich','Cafe/Lunch','cold_takeaway_zero_vat_eligible',0.95,[['ING_019',120],['ING_057',80],['ING_090',25],['ING_077',15]]],
  ['REC_014','Salmon & Greens Bowl','Modern/Healthy','cold_or_warm_bowl',3.91,[['ING_054',150],['ING_075',80],['ING_076',50],['ING_010',80],['ING_085',10]]],
  ['REC_015','Tofu Veggie Stir-Fry','Plant-Based','hot_takeaway',1.56,[['ING_061',150],['ING_074',70],['ING_079',70],['ING_069',50],['ING_088',20],['ING_086',15]]],
  ['REC_016',"Shepherd's / Cottage Pie",'British','hot_dine_or_takeaway',2.04,[['ING_045',140],['ING_066',220],['ING_029',25],['ING_026',40],['ING_069',50],['ING_068',50]]],
  ['REC_017','Sausage & Mash','British','hot_dine_or_takeaway',1.64,[['ING_052',150],['ING_066',220],['ING_029',25],['ING_026',40],['ING_068',50]]],
  ['REC_018','Loaded Cheese & Bacon Fries','Casual/Bar','hot_takeaway',1.56,[['ING_066',250],['ING_032',60],['ING_051',40],['ING_086',50]]],
  ['REC_019','Street Tacos','Mexican','hot_takeaway',2.95,[['ING_023',3],['ING_046',120],['ING_068',30],['ING_083',15],['ING_081',0.5]]],
  ['REC_020','Seafood Paella-Style Rice','Spanish','hot_dine_or_takeaway',3.99,[['ING_012',100],['ING_058',70],['ING_059',90],['ING_053',30],['ING_074',50],['ING_085',15]]],
  ['REC_021','Chickpea Shakshuka & Flatbread','Mediterranean','hot_dine_or_takeaway',1.51,[['ING_063',120],['ING_073',180],['ING_038',2],['ING_024',1],['ING_099',5]]],
  ['REC_022','Lamb Kofta & Yogurt Bowl','Middle Eastern','hot_dine_or_takeaway',3.62,[['ING_048',150],['ING_037',60],['ING_015',100],['ING_078',40],['ING_083',10]]],
  ['REC_023','Crispy Duck Noodle Bowl','East Asian','hot_dine_or_takeaway',4.20,[['ING_044',120],['ING_013',120],['ING_082',20],['ING_088',20],['ING_078',30]]],
  ['REC_024','Red Lentil Dahl & Rice','South Asian','hot_takeaway',1.04,[['ING_065',100],['ING_094',80],['ING_073',80],['ING_070',8],['ING_071',8],['ING_009',100]]],
  ['REC_025','Smoked Salmon Bagel / Sourdough','Cafe/Brunch','cold_takeaway_zero_vat_eligible',3.81,[['ING_021',90],['ING_056',80],['ING_031',30],['ING_081',0.25]]],
  ['REC_026','Mushroom Risotto','Italian','hot_dine_or_takeaway',2.37,[['ING_011',100],['ING_079',120],['ING_095',250],['ING_029',20],['ING_034',25]]],
  ['REC_027','Black Bean Burrito Bowl','Mexican','hot_takeaway',1.55,[['ING_064',110],['ING_009',100],['ING_080',0.5],['ING_072',50],['ING_031',30]]],
  ['REC_028','Crispy Chicken Wings (6pc)','Casual/Bar','hot_takeaway',1.50,[['ING_042',240],['ING_001',40],['ING_086',40],['ING_099',6]]],
  ['REC_029','Feta & Spinach Pie/Toastie','Mediterranean','hot_takeaway',2.17,[['ING_021',110],['ING_035',70],['ING_076',70],['ING_029',15]]],
  ['REC_030','Tempeh Peanut Stir-Fry','Plant-Based','hot_takeaway',2.07,[['ING_062',130],['ING_100',25],['ING_074',60],['ING_075',60],['ING_088',15],['ING_010',100]]]
].map(([id,name,cuisine,vatClass,estCogsGBP,items])=>({id,name,cuisine,vatClass,estCogsGBP,items}));

export const COMBOS = [
  { id:'CMB_001', label:'Mature cheddar + plain flour (carrots, yogurt)', estCogsGBP:1.52, items:[['ING_001',110],['ING_032',120],['ING_027',15],['ING_069',60],['ING_037',30]] },
  { id:'CMB_002', label:'Mozzarella + plain flour (peppers, tomato)', estCogsGBP:2.17, items:[['ING_001',110],['ING_033',120],['ING_028',15],['ING_074',60],['ING_072',30]] },
  { id:'CMB_003', label:'Feta + plain flour (broccoli, tinned tomato)', estCogsGBP:2.03, items:[['ING_001',110],['ING_035',120],['ING_029',15],['ING_075',60],['ING_073',30]] },
  { id:'CMB_004', label:'Goat cheese + plain flour (spinach, lemon)', estCogsGBP:2.87, items:[['ING_001',110],['ING_036',120],['ING_030',15],['ING_076',60],['ING_081',25]] },
  { id:'CMB_005', label:'Eggs + plain flour (lettuce, kimchi)', estCogsGBP:1.79, items:[['ING_001',110],['ING_038',100],['ING_080',50],['ING_077',60],['ING_092',30]] },
  { id:'CMB_006', label:'Whole chicken + plain flour (cucumber, sour cream)', estCogsGBP:1.14, items:[['ING_001',110],['ING_039',120],['ING_085',15],['ING_078',60],['ING_031',30]] },
  { id:'CMB_007', label:'Chicken breast + plain flour (spring onion, yogurt)', estCogsGBP:1.73, items:[['ING_001',110],['ING_040',120],['ING_086',15],['ING_082',60],['ING_037',30]] },
  { id:'CMB_008', label:'Chicken thigh + plain flour (herbs, tomato)', estCogsGBP:1.82, items:[['ING_001',110],['ING_041',120],['ING_087',15],['ING_083',60],['ING_072',30]] }
];

export function createRestaurant(opts={}) {
  const district=opts.district||'Soho';
  const s={
    district, day:0, hour:0, opened:false, closed:false, auto:true,
    chefs:1, reputation:50, cash:3000000, vatRegistered:false,
    stock:{}, stockLots:[], orders:[],
    today:{ customers:0, sales:0, food:0, vat:0, turned:0, soldOut:false },
    wagesDueMinor:0, vatDueMinor:0, ledger:[], history:[]
  };
  for(const ing of INGREDIENTS) s.stock[ing.id]=0;

  const districtDef=DISTRICTS[s.district];

  function post(description,debit,credit,amountMinor){
    if(amountMinor<=0)return;
    s.ledger.push({day:s.day,hour:s.hour,description,debit,credit,amountMinor});
  }
  function orderFrom(supplier,ingredientList){
    const lead=SUPPLIERS[supplier]?.lead??1;
    const items=ingredientList.map(([id,qty])=>{
      const ing=INGREDIENTS.find(i=>i.id===id);
      return {ingredientId:id,qty,costMinor:ing?Math.round(qty*ing.priceGBP*100):0};
    });
    const total=items.reduce((t,i)=>t+i.costMinor,0);
    s.orders.push({dayDue:s.day+lead,supplier,items,totalMinor:total});
  }
  function deliverDueOrders(){
    for(const o of s.orders.filter(o=>o.dayDue<=s.day)){
      if(o.totalMinor>s.cash){s.note=`Delivery from ${o.supplier} failed: not enough cash.`;continue;}
      s.cash-=o.totalMinor;
      post(`Delivery from ${o.supplier}`,'me.stock','me.cash',o.totalMinor);
      for(const it of o.items){
        s.stock[it.ingredientId]=(s.stock[it.ingredientId]||0)+it.qty;
        const ing=INGREDIENTS.find(i=>i.id===it.ingredientId);
        s.stockLots.push({ingredientId:it.ingredientId,qty:it.qty,unitCostMinor:ing?Math.round(ing.priceGBP*100):0,purchasedDay:s.day,expiresDay:s.day+(ing?.shelfDays??30),trimLossPct:ing?.trimLoss??0});
      }
    }
    s.orders=s.orders.filter(o=>o.dayDue>s.day);
  }
  function expireStock(){
    let wasted=0;
    for(const lot of s.stockLots){
      if(s.day>lot.expiresDay&&lot.qty>0){
        wasted+=Math.round(lot.qty*lot.unitCostMinor/100);
        s.stock[lot.ingredientId]=Math.max(0,(s.stock[lot.ingredientId]||0)-lot.qty);
        lot.qty=0;
      }
    }
    if(wasted>0)post('Waste write-off','me.waste','me.stock',wasted);
    s.stockLots=s.stockLots.filter(l=>l.qty>0);
  }
  function consumeRecipe(recipe){
    for(const [id,qty] of recipe.items){
      const stockQty=s.stock[id]||0;
      if(stockQty<qty) return false;
    }
    let cogs=0;
    for(const [id,qty] of recipe.items){
      s.stock[id]-=qty;
      const ing=INGREDIENTS.find(i=>i.id===id);
      if(ing) cogs+=Math.round(qty*ing.priceGBP*100*(1+ing.trimLoss));
    }
    return cogs;
  }
  function tradeBucket(bucket){
    const bucketShare={breakfast:0.15,lunch:0.30,dinner:0.40,late_night:0.15}[bucket]??0.25;
    const weekday=(s.day+4)%7;
    const busy=weekday>=5?1.2:(weekday===1||weekday===2)?0.9:1;
    const rep=0.4+0.6*(s.reputation/100);
    const maxCovers=14*s.chefs*(bucket==='dinner'?1.4:bucket==='lunch'?1.1:0.8);
    const arrivals=Math.round(districtDef.base*bucketShare*busy*rep);
    const seated=Math.min(arrivals,maxCovers);
    s.today.turned+=arrivals-seated;

    const menu=s.menu&&s.menu.length?s.menu:RECIPES.slice(0,5).map(r=>({...r,price:Math.round(r.estCogsGBP*250)}));
    for(let n=0;n<seated;n++){
      const chosen=menu[Math.floor(Math.random()*menu.length)];
      const cogs=consumeRecipe(chosen);
      if(cogs===false){s.today.soldOut=true;s.today.turned++;continue;}
      const gross=chosen.price||1100;
      const net=Math.round(gross/1.2);
      const vat=gross-net;
      s.cash+=gross;
      s.today.sales+=gross;
      s.today.vat+=vat;
      s.today.food+=cogs;
      s.today.customers++;
      post(`Sale: ${chosen.name}`,'me.cash','me.sales',net);
      post(`VAT on ${chosen.name}`,'me.cash','me.vat_liability',vat);
      post(`COGS: ${chosen.name}`,'me.food','me.stock',cogs);
    }
  }
  function endOfDay(){
    const wages=s.chefs*15000+12210;
    s.wagesDueMinor+=wages;
    if((s.day+4)%7===0){
      s.cash-=s.wagesDueMinor;
      post('Staff wages','me.wages','me.cash',s.wagesDueMinor);
      s.wagesDueMinor=0;
    }
    const util=6000;
    s.cash-=util;
    post('Power, water and other','me.other','me.cash',util);
    const date=new Date(Date.UTC(2026,0,1)+s.day*86400000);
    if(date.getUTCDate()===1&&s.day>0){
      s.cash-=districtDef.rent;
      post('Monthly rent','me.rent','me.cash',districtDef.rent);
    }
    const delta=(s.today.soldOut?-1:1)+(s.today.turned?-0.5:0);
    s.reputation=Math.max(0,Math.min(100,s.reputation+delta));
    s.history.push({day:s.day,cash:s.cash,sales:s.today.sales,customers:s.today.customers,rep:s.reputation});
    s.today={customers:0,sales:0,food:0,vat:0,turned:0,soldOut:false};
  }
  function step(){
    if(s.closed)return;
    s.day++; s.hour=0;
    expireStock();
    deliverDueOrders();
    for(const bucket of ['breakfast','lunch','dinner','late_night']) tradeBucket(bucket);
    endOfDay();
    if(s.cash<-500000) s.closed=true;
  }
  return {
    state:s, step,
    act:(action,payload)=>{
      if(action==='open'&&!s.opened){s.opened=true;}
      else if(action==='auto'){s.auto=!s.auto;}
      else if(action==='chef'){s.chefs=s.chefs===1?2:1;}
      else if(action==='order'&&payload){const {supplier,items}=payload;orderFrom(supplier,items);}
      else if(action==='setMenu'&&payload){s.menu=payload;}
      else if(action==='close'){s.closed=true;}
    }
  };
}
