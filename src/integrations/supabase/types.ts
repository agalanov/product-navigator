export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      characteristic_values: {
        Row: {
          characteristic_id: string
          id: string
          sort_order: number
          value: string
        }
        Insert: {
          characteristic_id: string
          id?: string
          sort_order?: number
          value?: string
        }
        Update: {
          characteristic_id?: string
          id?: string
          sort_order?: number
          value?: string
        }
        Relationships: [
          {
            foreignKeyName: "characteristic_values_characteristic_id_fkey"
            columns: ["characteristic_id"]
            isOneToOne: false
            referencedRelation: "product_characteristics"
            referencedColumns: ["id"]
          },
        ]
      }
      modification_values: {
        Row: {
          characteristic_value_id: string
          id: string
          modification_id: string
        }
        Insert: {
          characteristic_value_id: string
          id?: string
          modification_id: string
        }
        Update: {
          characteristic_value_id?: string
          id?: string
          modification_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "modification_values_characteristic_value_id_fkey"
            columns: ["characteristic_value_id"]
            isOneToOne: false
            referencedRelation: "characteristic_values"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "modification_values_modification_id_fkey"
            columns: ["modification_id"]
            isOneToOne: false
            referencedRelation: "product_modifications"
            referencedColumns: ["id"]
          },
        ]
      }
      product_characteristics: {
        Row: {
          created_at: string
          id: string
          name: string
          product_id: string
          sort_order: number
        }
        Insert: {
          created_at?: string
          id?: string
          name?: string
          product_id: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          product_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "product_characteristics_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_modifications: {
        Row: {
          article_number: string | null
          barcode: string | null
          buy_price: number | null
          created_at: string
          id: string
          image_url: string | null
          name: string
          product_id: string
          sale_price: number | null
        }
        Insert: {
          article_number?: string | null
          barcode?: string | null
          buy_price?: number | null
          created_at?: string
          id?: string
          image_url?: string | null
          name?: string
          product_id: string
          sale_price?: number | null
        }
        Update: {
          article_number?: string | null
          barcode?: string | null
          buy_price?: number | null
          created_at?: string
          id?: string
          image_url?: string | null
          name?: string
          product_id?: string
          sale_price?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "product_modifications_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          article_number: string | null
          barcode: string | null
          buy_price: number | null
          country: string | null
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          min_stock: number | null
          name: string
          product_group: string | null
          sale_price: number | null
          supplier: string | null
          unit: string | null
          updated_at: string
          vat_rate: string | null
          volume: number | null
          weight: number | null
        }
        Insert: {
          article_number?: string | null
          barcode?: string | null
          buy_price?: number | null
          country?: string | null
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          min_stock?: number | null
          name?: string
          product_group?: string | null
          sale_price?: number | null
          supplier?: string | null
          unit?: string | null
          updated_at?: string
          vat_rate?: string | null
          volume?: number | null
          weight?: number | null
        }
        Update: {
          article_number?: string | null
          barcode?: string | null
          buy_price?: number | null
          country?: string | null
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          min_stock?: number | null
          name?: string
          product_group?: string | null
          sale_price?: number | null
          supplier?: string | null
          unit?: string | null
          updated_at?: string
          vat_rate?: string | null
          volume?: number | null
          weight?: number | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string | null
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      purchase_order_items: {
        Row: {
          created_at: string
          id: string
          order_id: string
          price: number
          product_id: string | null
          product_name: string
          quantity: number
          sum: number
          vat_rate: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          order_id: string
          price?: number
          product_id?: string | null
          product_name?: string
          quantity?: number
          sum?: number
          vat_rate?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          order_id?: string
          price?: number
          product_id?: string | null
          product_name?: string
          quantity?: number
          sum?: number
          vat_rate?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "purchase_order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "purchase_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_orders: {
        Row: {
          comment: string | null
          created_at: string
          currency: string | null
          id: string
          order_date: string
          order_number: string
          organization: string | null
          status: string
          supplier: string | null
          total_sum: number | null
          updated_at: string
          user_id: string
          warehouse: string | null
        }
        Insert: {
          comment?: string | null
          created_at?: string
          currency?: string | null
          id?: string
          order_date?: string
          order_number?: string
          organization?: string | null
          status?: string
          supplier?: string | null
          total_sum?: number | null
          updated_at?: string
          user_id?: string
          warehouse?: string | null
        }
        Update: {
          comment?: string | null
          created_at?: string
          currency?: string | null
          id?: string
          order_date?: string
          order_number?: string
          organization?: string | null
          status?: string
          supplier?: string | null
          total_sum?: number | null
          updated_at?: string
          user_id?: string
          warehouse?: string | null
        }
        Relationships: []
      }
      supplier_invoice_items: {
        Row: {
          created_at: string
          id: string
          invoice_id: string
          price: number
          product_id: string | null
          product_name: string
          quantity: number
          sum: number
          vat_rate: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          invoice_id: string
          price?: number
          product_id?: string | null
          product_name?: string
          quantity?: number
          sum?: number
          vat_rate?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          invoice_id?: string
          price?: number
          product_id?: string | null
          product_name?: string
          quantity?: number
          sum?: number
          vat_rate?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "supplier_invoice_items_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "supplier_invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_invoice_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_invoices: {
        Row: {
          comment: string | null
          created_at: string
          currency: string | null
          id: string
          invoice_date: string
          invoice_number: string
          organization: string | null
          purchase_order_id: string | null
          status: string
          supplier: string | null
          total_sum: number | null
          updated_at: string
          user_id: string
          warehouse: string | null
        }
        Insert: {
          comment?: string | null
          created_at?: string
          currency?: string | null
          id?: string
          invoice_date?: string
          invoice_number?: string
          organization?: string | null
          purchase_order_id?: string | null
          status?: string
          supplier?: string | null
          total_sum?: number | null
          updated_at?: string
          user_id?: string
          warehouse?: string | null
        }
        Update: {
          comment?: string | null
          created_at?: string
          currency?: string | null
          id?: string
          invoice_date?: string
          invoice_number?: string
          organization?: string | null
          purchase_order_id?: string | null
          status?: string
          supplier?: string | null
          total_sum?: number | null
          updated_at?: string
          user_id?: string
          warehouse?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "supplier_invoices_purchase_order_id_fkey"
            columns: ["purchase_order_id"]
            isOneToOne: false
            referencedRelation: "purchase_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      supplies: {
        Row: {
          comment: string | null
          created_at: string
          currency: string | null
          id: string
          organization: string | null
          purchase_order_id: string | null
          status: string
          supplier: string | null
          supply_date: string
          supply_number: string
          total_sum: number | null
          updated_at: string
          user_id: string
          warehouse: string | null
        }
        Insert: {
          comment?: string | null
          created_at?: string
          currency?: string | null
          id?: string
          organization?: string | null
          purchase_order_id?: string | null
          status?: string
          supplier?: string | null
          supply_date?: string
          supply_number?: string
          total_sum?: number | null
          updated_at?: string
          user_id?: string
          warehouse?: string | null
        }
        Update: {
          comment?: string | null
          created_at?: string
          currency?: string | null
          id?: string
          organization?: string | null
          purchase_order_id?: string | null
          status?: string
          supplier?: string | null
          supply_date?: string
          supply_number?: string
          total_sum?: number | null
          updated_at?: string
          user_id?: string
          warehouse?: string | null
        }
        Relationships: []
      }
      supply_items: {
        Row: {
          created_at: string
          id: string
          price: number
          product_id: string | null
          product_name: string
          quantity: number
          sum: number
          supply_id: string
          vat_rate: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          price?: number
          product_id?: string | null
          product_name?: string
          quantity?: number
          sum?: number
          supply_id: string
          vat_rate?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          price?: number
          product_id?: string | null
          product_name?: string
          quantity?: number
          sum?: number
          supply_id?: string
          vat_rate?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "supply_items_supply_id_fkey"
            columns: ["supply_id"]
            isOneToOne: false
            referencedRelation: "supplies"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
