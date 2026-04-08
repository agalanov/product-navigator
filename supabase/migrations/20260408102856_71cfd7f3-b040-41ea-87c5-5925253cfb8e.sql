
-- Supplies (Приёмки)
CREATE TABLE public.supplies (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL DEFAULT auth.uid(),
  supply_number text NOT NULL DEFAULT '',
  supply_date timestamp with time zone NOT NULL DEFAULT now(),
  status text NOT NULL DEFAULT 'Новый',
  supplier text DEFAULT '',
  warehouse text DEFAULT 'Основной склад',
  organization text DEFAULT '',
  currency text DEFAULT 'RUB',
  comment text DEFAULT '',
  total_sum numeric DEFAULT 0,
  purchase_order_id uuid DEFAULT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.supplies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Auth users can view supplies" ON public.supplies FOR SELECT TO authenticated USING (true);
CREATE POLICY "Auth users can insert supplies" ON public.supplies FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Auth users can update supplies" ON public.supplies FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Auth users can delete supplies" ON public.supplies FOR DELETE TO authenticated USING (true);

-- Supply items
CREATE TABLE public.supply_items (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  supply_id uuid NOT NULL REFERENCES public.supplies(id) ON DELETE CASCADE,
  product_id uuid DEFAULT NULL,
  product_name text NOT NULL DEFAULT '',
  quantity numeric NOT NULL DEFAULT 1,
  price numeric NOT NULL DEFAULT 0,
  vat_rate text DEFAULT 'Без НДС',
  sum numeric NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.supply_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Auth users can view supply_items" ON public.supply_items FOR SELECT TO authenticated USING (true);
CREATE POLICY "Auth users can insert supply_items" ON public.supply_items FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Auth users can update supply_items" ON public.supply_items FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Auth users can delete supply_items" ON public.supply_items FOR DELETE TO authenticated USING (true);
