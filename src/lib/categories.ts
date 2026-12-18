export interface CategoryTemplate {
  name: string;
  variantLabelHint: string;
  variantPlaceholder: string;
  specKeys: string[];
  subCategories: string[];
}

export const CATEGORY_TEMPLATES: CategoryTemplate[] = [
  {
    name: 'Fashion & Apparel',
    variantLabelHint: 'Size (e.g. S, M, L, XL, Free Size)',
    variantPlaceholder: 'M - Pink',
    specKeys: ['Fabric / Material', 'Fit Type', 'Pattern', 'Occasion', 'Wash Care', 'Color'],
    subCategories: ['Kurtis & Ethnic', 'Tops & Tees', 'Dresses', 'Sarees', 'Co-ord Sets', 'Winterwear'],
  },
  {
    name: 'Jewellery & Accessories',
    variantLabelHint: 'Finish / Size / Set Type',
    variantPlaceholder: 'Gold Plated - Free Size',
    specKeys: ['Base Material', 'Plating', 'Stone Type', 'Occasion', 'Weight (g)', 'Color'],
    subCategories: ['Earrings', 'Necklaces', 'Bangles & Bracelets', 'Rings', 'Hair Accessories', 'Bags & Clutches'],
  },
  {
    name: 'Beauty & Skincare',
    variantLabelHint: 'Volume / Shade (e.g. 50ml, 100ml, Ivory)',
    variantPlaceholder: '50ml',
    specKeys: ['Skin / Hair Type', 'Key Ingredients', 'Net Quantity', 'Finish', 'Shelf Life', 'Scent'],
    subCategories: ['Makeup', 'Skincare', 'Haircare', 'Fragrances', 'Grooming', 'Combos'],
  },
  {
    name: 'Footwear',
    variantLabelHint: 'UK Size (e.g. UK 4, UK 5, UK 6, UK 7)',
    variantPlaceholder: 'UK 6 - Beige',
    specKeys: ['Outer Material', 'Sole Material', 'Heel Height', 'Closure Type', 'Occasion', 'Color'],
    subCategories: ['Heels', 'Flats & Sandals', 'Sneakers', 'Ethnic Juttis', 'Slides'],
  },
  {
    name: 'Home & Kitchen',
    variantLabelHint: 'Pack Size / Capacity / Color',
    variantPlaceholder: 'Set of 2 - Rose Gold',
    specKeys: ['Material', 'Dimensions', 'Weight', 'Capacity', 'Included in Box', 'Care Instructions'],
    subCategories: ['Decor', 'Storage & Organizers', 'Kitchen Tools', 'Bedsheets & Curtains', 'Lighting'],
  },
  {
    name: 'Electronics & Gadgets',
    variantLabelHint: 'Storage / Color / Edition',
    variantPlaceholder: 'Black - Standard',
    specKeys: ['Model Name', 'Connectivity', 'Battery Life', 'Compatible With', 'In the Box', 'Color'],
    subCategories: ['Earbuds & Audio', 'Smartwatches', 'Phone Cases & Chargers', 'Lighting & Ring Lights', 'Mini Gadgets'],
  },
  {
    name: 'Kids & Toys',
    variantLabelHint: 'Age Group / Size',
    variantPlaceholder: '3-5 Years',
    specKeys: ['Age Group', 'Material', 'Safety Certified', 'Battery Required', 'Dimensions', 'Color'],
    subCategories: ['Kids Clothing', 'Educational Toys', 'Soft Toys', 'School Supplies'],
  },
  {
    name: 'Other / Daily Deals',
    variantLabelHint: 'Variant / Size / Color',
    variantPlaceholder: 'Standard',
    specKeys: ['Material', 'Dimensions', 'Weight', 'Pack Contents', 'Color'],
    subCategories: ['Trending Combo', 'Gift Sets', 'Stationery', 'Travel Essentials'],
  },
];

export function getCategoryTemplate(categoryName: string): CategoryTemplate {
  return (
    CATEGORY_TEMPLATES.find((c) => c.name === categoryName) ||
    CATEGORY_TEMPLATES[CATEGORY_TEMPLATES.length - 1]
  );
}