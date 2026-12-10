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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      conversas: {
        Row: {
          clienteId: string
          created_at: string
          tatuadorId: string
        }
        ComputedFields: never
        Insert: {
          clienteId: string
          created_at?: string
          tatuadorId: string
        }
        Update: {
          clienteId?: string
          created_at?: string
          tatuadorId?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversas_clienteId_fkey"
            columns: ["clienteId"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversas_tatuadorId_fkey"
            columns: ["tatuadorId"]
            isOneToOne: false
            referencedRelation: "tatuadores"
            referencedColumns: ["_id"]
          },
        ]
      }
      mensagens: {
        Row: {
          _id: string
          autor: string
          clienteId: string
          data: string
          sender_id: string
          tatuadorId: string
          texto: string
        }
        ComputedFields: never
        Insert: {
          _id?: string
          autor: string
          clienteId: string
          data?: string
          sender_id: string
          tatuadorId: string
          texto: string
        }
        Update: {
          _id?: string
          autor?: string
          clienteId?: string
          data?: string
          sender_id?: string
          tatuadorId?: string
          texto?: string
        }
        Relationships: [
          {
            foreignKeyName: "mensagens_clienteId_fkey"
            columns: ["clienteId"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mensagens_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mensagens_tatuadorId_fkey"
            columns: ["tatuadorId"]
            isOneToOne: false
            referencedRelation: "tatuadores"
            referencedColumns: ["_id"]
          },
        ]
      }
      portfolios: {
        Row: {
          _id: string
          created_at: string
          descricao: string
          estilo: string
          imagemUrl: string
          tatuadorId: string
          titulo: string
        }
        ComputedFields: never
        Insert: {
          _id?: string
          created_at?: string
          descricao?: string
          estilo?: string
          imagemUrl?: string
          tatuadorId: string
          titulo: string
        }
        Update: {
          _id?: string
          created_at?: string
          descricao?: string
          estilo?: string
          imagemUrl?: string
          tatuadorId?: string
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: "portfolios_tatuadorId_fkey"
            columns: ["tatuadorId"]
            isOneToOne: false
            referencedRelation: "tatuadores"
            referencedColumns: ["_id"]
          },
        ]
      }
      profiles: {
        Row: {
          amail: string
          created_at: string
          id: string
          idade: number | null
          nome: string
          telefone: string
          tipo: string
        }
        ComputedFields: never
        Insert: {
          amail: string
          created_at?: string
          id: string
          idade?: number | null
          nome: string
          telefone?: string
          tipo?: string
        }
        Update: {
          amail?: string
          created_at?: string
          id?: string
          idade?: number | null
          nome?: string
          telefone?: string
          tipo?: string
        }
        Relationships: []
      }
      tatuadores: {
        Row: {
          _id: string
          bio: string
          created_at: string
          especialidafdes: string[]
          estudio: NonNullable<Json>
          owner_id: string | null
          UsuarioId: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          _id?: string
          bio?: string
          created_at?: string
          especialidafdes?: string[]
          estudio?: NonNullable<Json>
          owner_id?: string | null
          UsuarioId: NonNullable<Json>
        }
        Update: {
          _id?: string
          bio?: string
          created_at?: string
          especialidafdes?: string[]
          estudio?: NonNullable<Json>
          owner_id?: string | null
          UsuarioId?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "tatuadores_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: true
            referencedRelation: "profiles"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
