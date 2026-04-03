
-- Create products table
CREATE TABLE public.products (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL DEFAULT '',
  article_number TEXT DEFAULT '',
  barcode TEXT DEFAULT '',
  unit TEXT DEFAULT 'шт',
  product_group TEXT DEFAULT '',
  supplier TEXT DEFAULT '',
  country TEXT DEFAULT '',
  description TEXT DEFAULT '',
  weight NUMERIC DEFAULT 0,
  volume NUMERIC DEFAULT 0,
  vat_rate TEXT DEFAULT 'Без НДС',
  sale_price NUMERIC DEFAULT 0,
  buy_price NUMERIC DEFAULT 0,
  min_stock NUMERIC DEFAULT 0,
  image_url TEXT DEFAULT '',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Public read/write for now (no auth yet)
CREATE POLICY "Anyone can view products" ON public.products FOR SELECT USING (true);
CREATE POLICY "Anyone can create products" ON public.products FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update products" ON public.products FOR UPDATE USING (true);
CREATE POLICY "Anyone can delete products" ON public.products FOR DELETE USING (true);

-- Timestamp trigger
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
