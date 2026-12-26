
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "public": {
          Tables: {
            "cart_items": {
                  Row: {
                    "created_at": string,"customer_id": string,"product_id": number,"quantity": number
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"customer_id": string,"product_id": number,"quantity"?: number
                  }
                  Update: {
                    "created_at"?: string,"customer_id"?: string,"product_id"?: number,"quantity"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "cart_items_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "cart_items_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "menu"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "cart_items_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    }
                  ]
                },"categories": {
                  Row: {
                    "id": number,"name": string,"position": number
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: never,"name": string,"position": number
                  }
                  Update: {
                    "id"?: never,"name"?: string,"position"?: number
                  }
                  Relationships: [
                    
                  ]
                },"conversations": {
                  Row: {
                    "customer_id": string,"customer_name": string,"customer_read_at": string,"id": number,"is_demo": boolean,"last_message": string,"last_message_at": string,"last_sender_id": string | null,"shop_id": number,"shop_name": string,"shop_read_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "customer_id": string,"customer_name": string,"customer_read_at"?: string,"id"?: never,"is_demo"?: boolean,"last_message"?: string,"last_message_at"?: string,"last_sender_id"?: string | null,"shop_id": number,"shop_name": string,"shop_read_at"?: string
                  }
                  Update: {
                    "customer_id"?: string,"customer_name"?: string,"customer_read_at"?: string,"id"?: never,"is_demo"?: boolean,"last_message"?: string,"last_message_at"?: string,"last_sender_id"?: string | null,"shop_id"?: number,"shop_name"?: string,"shop_read_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "conversations_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "conversations_shop_id_fkey"
      columns: ["shop_id"]
isOneToOne: false
      referencedRelation: "menu"
      referencedColumns: ["shop_id"]
    },{
      foreignKeyName: "conversations_shop_id_fkey"
      columns: ["shop_id"]
isOneToOne: false
      referencedRelation: "shops"
      referencedColumns: ["id"]
    }
                  ]
                },"favorites": {
                  Row: {
                    "created_at": string,"customer_id": string,"product_id": number
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"customer_id": string,"product_id": number
                  }
                  Update: {
                    "created_at"?: string,"customer_id"?: string,"product_id"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "favorites_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "favorites_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "menu"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "favorites_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    }
                  ]
                },"loan_entries": {
                  Row: {
                    "amount": number,"created_at": string,"customer_id": string,"id": number,"is_demo": boolean,"kind": Database["public"]['Enums']["loan_entry_kind"],"order_id": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "amount": number,"created_at"?: string,"customer_id": string,"id"?: never,"is_demo"?: boolean,"kind": Database["public"]['Enums']["loan_entry_kind"],"order_id"?: number | null
                  }
                  Update: {
                    "amount"?: number,"created_at"?: string,"customer_id"?: string,"id"?: never,"is_demo"?: boolean,"kind"?: Database["public"]['Enums']["loan_entry_kind"],"order_id"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "loan_entries_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "loan_entries_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    }
                  ]
                },"messages": {
                  Row: {
                    "body": string,"conversation_id": number,"created_at": string,"id": number,"sender_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "body": string,"conversation_id": number,"created_at"?: string,"id"?: never,"sender_id": string
                  }
                  Update: {
                    "body"?: string,"conversation_id"?: number,"created_at"?: string,"id"?: never,"sender_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "messages_conversation_id_fkey"
      columns: ["conversation_id"]
isOneToOne: false
      referencedRelation: "conversations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "messages_sender_id_fkey"
      columns: ["sender_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"notifications": {
                  Row: {
                    "body": string,"created_at": string,"href": string,"id": number,"read_at": string | null,"title": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "body"?: string,"created_at"?: string,"href"?: string,"id"?: never,"read_at"?: string | null,"title": string,"user_id": string
                  }
                  Update: {
                    "body"?: string,"created_at"?: string,"href"?: string,"id"?: never,"read_at"?: string | null,"title"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "notifications_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"order_items": {
                  Row: {
                    "id": number,"name": string,"order_id": number,"price": number,"product_id": number | null,"quantity": number
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: never,"name": string,"order_id": number,"price": number,"product_id"?: number | null,"quantity": number
                  }
                  Update: {
                    "id"?: never,"name"?: string,"order_id"?: number,"price"?: number,"product_id"?: number | null,"quantity"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "order_items_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "order_items_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "menu"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "order_items_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    }
                  ]
                },"orders": {
                  Row: {
                    "created_at": string,"customer_id": string,"customer_name": string,"customer_phone": string | null,"id": number,"is_demo": boolean,"note": string,"payment": Database["public"]['Enums']["payment_method"],"shop_id": number,"shop_name": string,"status": Database["public"]['Enums']["order_status"],"total": number,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"customer_id": string,"customer_name": string,"customer_phone"?: string | null,"id"?: never,"is_demo"?: boolean,"note"?: string,"payment"?: Database["public"]['Enums']["payment_method"],"shop_id": number,"shop_name": string,"status"?: Database["public"]['Enums']["order_status"],"total": number,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"customer_id"?: string,"customer_name"?: string,"customer_phone"?: string | null,"id"?: never,"is_demo"?: boolean,"note"?: string,"payment"?: Database["public"]['Enums']["payment_method"],"shop_id"?: number,"shop_name"?: string,"status"?: Database["public"]['Enums']["order_status"],"total"?: number,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "orders_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "orders_shop_id_fkey"
      columns: ["shop_id"]
isOneToOne: false
      referencedRelation: "menu"
      referencedColumns: ["shop_id"]
    },{
      foreignKeyName: "orders_shop_id_fkey"
      columns: ["shop_id"]
isOneToOne: false
      referencedRelation: "shops"
      referencedColumns: ["id"]
    }
                  ]
                },"product_categories": {
                  Row: {
                    "category_id": number,"product_id": number
                  }
                  ComputedFields: never
                  Insert: {
                    "category_id": number,"product_id": number
                  }
                  Update: {
                    "category_id"?: number,"product_id"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "product_categories_category_id_fkey"
      columns: ["category_id"]
isOneToOne: false
      referencedRelation: "categories"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "product_categories_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "menu"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "product_categories_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    }
                  ]
                },"products": {
                  Row: {
                    "art": string | null,"created_at": string,"description": string,"id": number,"image_path": string | null,"is_available": boolean,"name": string,"price": number,"rating_average": number,"rating_count": number,"seed_key": string | null,"shop_id": number
                  }
                  ComputedFields: never
                  Insert: {
                    "art"?: string | null,"created_at"?: string,"description": string,"id"?: never,"image_path"?: string | null,"is_available"?: boolean,"name": string,"price": number,"rating_average"?: number,"rating_count"?: number,"seed_key"?: string | null,"shop_id": number
                  }
                  Update: {
                    "art"?: string | null,"created_at"?: string,"description"?: string,"id"?: never,"image_path"?: string | null,"is_available"?: boolean,"name"?: string,"price"?: number,"rating_average"?: number,"rating_count"?: number,"seed_key"?: string | null,"shop_id"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "products_shop_id_fkey"
      columns: ["shop_id"]
isOneToOne: false
      referencedRelation: "menu"
      referencedColumns: ["shop_id"]
    },{
      foreignKeyName: "products_shop_id_fkey"
      columns: ["shop_id"]
isOneToOne: false
      referencedRelation: "shops"
      referencedColumns: ["id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "avatar_path": string | null,"created_at": string,"email": string,"email_verified": boolean,"full_name": string,"id": string,"is_demo": boolean,"loan_enabled": boolean,"loan_limit": number,"phone": string | null,"role": Database["public"]['Enums']["user_role"]
                  }
                  ComputedFields: never
                  Insert: {
                    "avatar_path"?: string | null,"created_at"?: string,"email": string,"email_verified"?: boolean,"full_name": string,"id": string,"is_demo"?: boolean,"loan_enabled"?: boolean,"loan_limit"?: number,"phone"?: string | null,"role"?: Database["public"]['Enums']["user_role"]
                  }
                  Update: {
                    "avatar_path"?: string | null,"created_at"?: string,"email"?: string,"email_verified"?: boolean,"full_name"?: string,"id"?: string,"is_demo"?: boolean,"loan_enabled"?: boolean,"loan_limit"?: number,"phone"?: string | null,"role"?: Database["public"]['Enums']["user_role"]
                  }
                  Relationships: [
                    
                  ]
                },"reviews": {
                  Row: {
                    "author_name": string,"comment": string,"created_at": string,"customer_id": string,"id": number,"is_demo": boolean,"product_id": number,"rating": number,"shop_id": number
                  }
                  ComputedFields: never
                  Insert: {
                    "author_name": string,"comment"?: string,"created_at"?: string,"customer_id": string,"id"?: never,"is_demo"?: boolean,"product_id": number,"rating": number,"shop_id": number
                  }
                  Update: {
                    "author_name"?: string,"comment"?: string,"created_at"?: string,"customer_id"?: string,"id"?: never,"is_demo"?: boolean,"product_id"?: number,"rating"?: number,"shop_id"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "reviews_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "reviews_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "menu"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "reviews_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "reviews_shop_id_fkey"
      columns: ["shop_id"]
isOneToOne: false
      referencedRelation: "menu"
      referencedColumns: ["shop_id"]
    },{
      foreignKeyName: "reviews_shop_id_fkey"
      columns: ["shop_id"]
isOneToOne: false
      referencedRelation: "shops"
      referencedColumns: ["id"]
    }
                  ]
                },"shops": {
                  Row: {
                    "created_at": string,"description": string,"id": number,"is_approved": boolean,"is_demo": boolean,"logo_path": string | null,"name": string,"owner_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"description"?: string,"id"?: never,"is_approved"?: boolean,"is_demo"?: boolean,"logo_path"?: string | null,"name": string,"owner_id": string
                  }
                  Update: {
                    "created_at"?: string,"description"?: string,"id"?: never,"is_approved"?: boolean,"is_demo"?: boolean,"logo_path"?: string | null,"name"?: string,"owner_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "shops_owner_id_fkey"
      columns: ["owner_id"]
isOneToOne: true
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            "loan_balances": {
                  Row: {
                    "balance": number | null,"customer_id": string
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "loan_entries_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"menu": {
                  Row: {
                    "art": string | null,"categories": (string)[] | null,"created_at": string,"description": string,"id": number,"image_path": string | null,"is_approved": boolean,"is_available": boolean,"is_sample": boolean,"name": string,"price": number,"rating_average": number,"rating_count": number,"shop_id": number,"shop_name": string
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                }
          }
          Functions: {
            "daily_sales":
{ Args: { "p_days"?: number }; Returns: {
              "day": string,"orders": number,"total": number
            }[]
                           },
"mark_chat_read":
{ Args: { "p_chat": number }; Returns: undefined
                           },
"open_chat":
{ Args: { "p_order"?: number,"p_shop"?: number }; Returns: number
                           },
"place_order":
{ Args: { "p_note"?: string,"p_payment": Database["public"]['Enums']["payment_method"] }; Returns: (number)[]
                           },
"record_repayment":
{ Args: { "p_amount": number,"p_customer": string }; Returns: undefined
                           },
"save_product":
{ Args: { "p_available": boolean,"p_categories": (number)[],"p_description": string,"p_id": number,"p_image_path": string,"p_name": string,"p_price": number }; Returns: number
                           },
"save_review":
{ Args: { "p_comment"?: string,"p_product": number,"p_rating": number }; Returns: undefined
                           },
"set_loan":
{ Args: { "p_customer": string,"p_enabled": boolean,"p_limit": number }; Returns: undefined
                           },
"set_order_status":
{ Args: { "p_order": number,"p_status": Database["public"]['Enums']["order_status"] }; Returns: undefined
                           },
"set_shop_approval":
{ Args: { "p_approved": boolean,"p_shop": number }; Returns: undefined
                           }
          }
          Enums: {
            "loan_entry_kind": "order"|"refund"|"repayment","order_status": "placed"|"preparing"|"ready"|"collected"|"cancelled","payment_method": "cash"|"loan","user_role": "customer"|"vendor"|"admin"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "public": {
          Enums: {
            "loan_entry_kind": ["order", "refund", "repayment"],"order_status": ["placed", "preparing", "ready", "collected", "cancelled"],"payment_method": ["cash", "loan"],"user_role": ["customer", "vendor", "admin"]
          }
        }
} as const
