-- SuperTimes Watch Boutique - Seed Data
-- Run after supabase/schema.sql in Supabase SQL Editor

insert into public.store_settings (
  id,
  shop_name,
  tagline,
  whatsapp_number,
  store_address,
  store_hours,
  promo_banner_text,
  marquee_text
)
values (
  1,
  'SUPERTIMES',
  'Authorized Titan, Sonata & Fastrack Boutique',
  '919876543210',
  'Main Market Road, Watch Plaza, Ground Floor',
  'Mon – Sun • 10:00 AM – 9:00 PM',
  'DISCOVER YOUR STYLE. EXPLORE OUR LATEST COLLECTIONS.  |  TITAN • SONATA • FASTRACK',
  'A WATCH FOR EVERY MOMENT  •  TITAN HERITAGE  •  SONATA EVERYDAY  •  FASTRACK EDGE  •  ORDER VIA WHATSAPP'
)
on conflict (id) do nothing;

insert into public.watches (
  title, sku, brand, category, gender, vibe, price, mrp, rating, reviews_count, badge,
  colors, strap_material, dial_color, water_resistance, warranty, description, images,
  in_stock, is_trending, is_featured
)
values
  (
    'Fastrack Hype Smartwatch Blue Silicone Edition',
    '38169PP02W',
    'Fastrack',
    'Smart',
    'Guys',
    'Adventure',
    1295, 1850, 4.5, 12, 'Trending',
    '[{"name":"Midnight Blue","hex":"#1e3a8a"},{"name":"Stealth Black","hex":"#1f2421"}]'::jsonb,
    'Textured Silicone', 'AMOLED Black', 'IP68 / 5 ATM', '24 Months Fastrack Warranty',
    'Built for outdoor trails and bold street style, featuring a crisp AMOLED digital face and sweat-resistant silicone strap.',
    array['/images/watches/fastrack-hype-green.jpg'],
    true, true, true
  ),
  (
    'Vyb Seeker By Fastrack Quartz Analog Blue Dial Gold Watch',
    'FV60032QM01W',
    'Fastrack',
    'Analog',
    'Girls',
    'Festive',
    2095, 2990, 4.7, 12, 'Best Seller',
    '[{"name":"Royal Gold","hex":"#c59b27"},{"name":"Rose Blush","hex":"#e29578"}]'::jsonb,
    'Gold-Tone Metal Link', 'Cobalt Blue', '3 ATM / 30m', '24 Months Fastrack Warranty',
    'Chic Roman-numeral dial paired with a striking crimson seconds hand and gold-plated bracelet links.',
    array['/images/watches/fastrack-vyb-seeker.webp'],
    true, true, true
  ),
  (
    'Fastrack Groove Rugged Analog-Digital Black Resin Watch',
    '3315SL04',
    'Fastrack',
    'Digital',
    'Guys',
    'Sport',
    3495, 4495, 4.8, 46, 'New Arrival',
    '[{"name":"Carbon Black","hex":"#18181b"},{"name":"Steel Slate","hex":"#475569"}]'::jsonb,
    'Shock-Resistant Resin', 'Matte Black Ani-Digi', '10 ATM / 100m', '24 Months Fastrack Warranty',
    'Heavy-duty analog-digital sport timepiece with recessed subdials and rugged shock-resistant housing.',
    array['/images/watches/fastrack-groove-neon.jpg'],
    true, false, true
  ),
  (
    'Titan Edge Rose Gold & Black Leather Dress Watch',
    '1696NC01',
    'Titan',
    'Analog',
    'Guys',
    'Minimalist',
    14995, 17995, 4.9, 88, 'Best Seller',
    '[{"name":"Rose Gold & Black","hex":"#b45309"},{"name":"Obsidian Black","hex":"#18181b"}]'::jsonb,
    'Genuine Alligator-Grain Leather', 'Guilloche Black', '3 ATM / 30m', '24 Months Titan Warranty',
    'Ultra-refined fluted bezel dress timepiece crafted with warm rose-gold finishing and stitched black leather strap.',
    array['/images/watches/titan-edge-ceramic.webp'],
    true, true, true
  ),
  (
    'Titan Raga Viva Classic Women''s Bracelet Analog Watch',
    '2606WM08',
    'Titan',
    'Analog',
    'Girls',
    'Festive',
    5295, 6295, 4.9, 134, 'Best Seller',
    '[{"name":"Warm Gold","hex":"#d4a359"},{"name":"Pearl White","hex":"#fff1f2"}]'::jsonb,
    'Brushed Metallic Bracelet', 'Champagne Ivory', '3 ATM / 30m', '24 Months Titan Warranty',
    'Delicate jewelry-inspired bracelet timepiece from Titan Raga with luminous metallic finishing.',
    array['/images/watches/titan-raga-rose.webp'],
    true, true, false
  ),
  (
    'Sonata Poze Minimalist Brushed Stainless Steel Watch',
    'SP70011SM01W',
    'Sonata',
    'Analog',
    'Unisex',
    'Minimalist',
    1195, 1595, 4.6, 93, 'Best Seller',
    '[{"name":"Brushed Silver","hex":"#d4d4d8"},{"name":"Steel Blue","hex":"#0284c7"}]'::jsonb,
    'Brushed Stainless Steel', 'Clean Slate Silver', '3 ATM / 30m', '12 Months Sonata Warranty',
    'Modern everyday minimalism from Sonata Poze with breathable brushed stainless steel bracelet.',
    array['/images/watches/sonata-poze-silver.webp'],
    true, true, false
  )
on conflict (sku) do nothing;
