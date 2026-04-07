
CREATE TABLE public.supplier_invoices (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) NOT NULL DEFAULT auth.uid(),
  invoice_number TEXT NOT NULL DEFAULT '',
  invoice_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  status TEXT NOT NULL DEFAULT 'Новый',
  supplier TEXT DEFAULT '',
  warehouse TEXT DEFAULT 'Основной склад',
  organization TEXT DEFAULT '',
  currency TEXT DEFAULT 'RUB',
  comment TEXT DEFAULT '',
  total_sum NUMERIC DEFAULT 0,
  purchase_order_id UUID REFERENCES public.purchase_orders(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE public.supplier_invoice_items (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  invoice_id UUID REFERENCES public.supplier_invoices(id) ON DELETE CASCADE NOT NULL,
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL DEFAULT '',
  quantity NUMERIC NOT NULL DEFAULT 1,
  price NUMERIC NOT NULL DEFAULT 0,
  vat_rate TEXT DEFAULT 'Без НДС',
  sum NUMERIC NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.supplier_invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.supplier_invoice_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Auth users can view supplier_invoices" ON public.supplier_invoices FOR SELECT TO authenticated USING (true);
CREATE POLICY "Auth users can insert supplier_invoices" ON public.supplier_invoices FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Auth users can update supplier_invoices" ON public.supplier_invoices FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Auth users can delete supplier_invoices" ON public.supplier_invoices FOR DELETE TO authenticated USING (true);

CREATE POLICY "Auth users can view supplier_invoice_items" ON public.supplier_invoice_items FOR SELECT TO authenticated USING (true);
CREATE POLICY "Auth users can insert supplier_invoice_items" ON public.supplier_invoice_items FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Auth users can update supplier_invoice_items" ON public.supplier_invoice_items FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Auth users can delete supplier_invoice_items" ON public.supplier_invoice_items FOR DELETE TO authenticated USING (true);

CREATE TRIGGER update_supplier_invoices_updated_at
  BEFORE UPDATE ON public.supplier_invoices
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
