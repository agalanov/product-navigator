
-- Characteristics (e.g. "Размер", "Цвет") linked to a product
CREATE TABLE public.product_characteristics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Values for each characteristic (e.g. "S", "M", "L" for "Размер")
CREATE TABLE public.characteristic_values (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  characteristic_id uuid NOT NULL REFERENCES public.product_characteristics(id) ON DELETE CASCADE,
  value text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0
);

-- Modifications (variants) of a product
CREATE TABLE public.product_modifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT '',
  article_number text DEFAULT '',
  barcode text DEFAULT '',
  sale_price numeric DEFAULT 0,
  buy_price numeric DEFAULT 0,
  image_url text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Junction: which characteristic values make up a modification
CREATE TABLE public.modification_values (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  modification_id uuid NOT NULL REFERENCES public.product_modifications(id) ON DELETE CASCADE,
  characteristic_value_id uuid NOT NULL REFERENCES public.characteristic_values(id) ON DELETE CASCADE,
  UNIQUE(modification_id, characteristic_value_id)
);

-- RLS for all tables
ALTER TABLE public.product_characteristics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.characteristic_values ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_modifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.modification_values ENABLE ROW LEVEL SECURITY;

-- product_characteristics policies
CREATE POLICY "Auth users can view product_characteristics" ON public.product_characteristics FOR SELECT TO authenticated USING (true);
CREATE POLICY "Auth users can insert product_characteristics" ON public.product_characteristics FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Auth users can update product_characteristics" ON public.product_characteristics FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Auth users can delete product_characteristics" ON public.product_characteristics FOR DELETE TO authenticated USING (true);

-- characteristic_values policies
CREATE POLICY "Auth users can view characteristic_values" ON public.characteristic_values FOR SELECT TO authenticated USING (true);
CREATE POLICY "Auth users can insert characteristic_values" ON public.characteristic_values FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Auth users can update characteristic_values" ON public.characteristic_values FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Auth users can delete characteristic_values" ON public.characteristic_values FOR DELETE TO authenticated USING (true);

-- product_modifications policies
CREATE POLICY "Auth users can view product_modifications" ON public.product_modifications FOR SELECT TO authenticated USING (true);
CREATE POLICY "Auth users can insert product_modifications" ON public.product_modifications FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Auth users can update product_modifications" ON public.product_modifications FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Auth users can delete product_modifications" ON public.product_modifications FOR DELETE TO authenticated USING (true);

-- modification_values policies
CREATE POLICY "Auth users can view modification_values" ON public.modification_values FOR SELECT TO authenticated USING (true);
CREATE POLICY "Auth users can insert modification_values" ON public.modification_values FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Auth users can update modification_values" ON public.modification_values FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Auth users can delete modification_values" ON public.modification_values FOR DELETE TO authenticated USING (true);
