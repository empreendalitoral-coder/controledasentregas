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
      abastecimentos: {
        Row: {
          created_at: string
          data: string
          id: string
          km: number | null
          litros: number
          observacao: string | null
          posto: string | null
          user_id: string
          valor_total: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data: string
          id?: string
          km?: number | null
          litros: number
          observacao?: string | null
          posto?: string | null
          user_id: string
          valor_total: number
        }
        Update: {
          created_at?: string
          data?: string
          id?: string
          km?: number | null
          litros?: number
          observacao?: string | null
          posto?: string | null
          user_id?: string
          valor_total?: number
        }
        Relationships: []
      }
      administradores: {
        Row: {
          ativo: boolean
          created_at: string
          id: string
          nome: string
          telefone: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          id?: string
          nome: string
          telefone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          id?: string
          nome?: string
          telefone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      avisos: {
        Row: {
          ativo: boolean
          created_at: string
          criado_por: string | null
          id: string
          mensagem: string
          titulo: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          criado_por?: string | null
          id?: string
          mensagem: string
          titulo: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          criado_por?: string | null
          id?: string
          mensagem?: string
          titulo?: string
        }
        Relationships: []
      }
      avisos_lidos: {
        Row: {
          aviso_id: string
          lido_em: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          aviso_id: string
          lido_em?: string
          user_id: string
        }
        Update: {
          aviso_id?: string
          lido_em?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "avisos_lidos_aviso_id_fkey"
            columns: ["aviso_id"]
            isOneToOne: false
            referencedRelation: "avisos"
            referencedColumns: ["id"]
          },
        ]
      }
      cartao_lancamentos: {
        Row: {
          cartao_id: string
          categoria: string | null
          created_at: string
          data_compra: string
          descricao: string
          id: string
          parcelas: number
          user_id: string
          valor_total: number
        }
        ComputedFields: never
        Insert: {
          cartao_id: string
          categoria?: string | null
          created_at?: string
          data_compra?: string
          descricao: string
          id?: string
          parcelas?: number
          user_id: string
          valor_total: number
        }
        Update: {
          cartao_id?: string
          categoria?: string | null
          created_at?: string
          data_compra?: string
          descricao?: string
          id?: string
          parcelas?: number
          user_id?: string
          valor_total?: number
        }
        Relationships: [
          {
            foreignKeyName: "cartao_lancamentos_cartao_id_fkey"
            columns: ["cartao_id"]
            isOneToOne: false
            referencedRelation: "cartoes_credito"
            referencedColumns: ["id"]
          },
        ]
      }
      cartoes_credito: {
        Row: {
          cor: string | null
          created_at: string
          dia_fechamento: number
          dia_vencimento: number
          id: string
          limite: number
          nome: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cor?: string | null
          created_at?: string
          dia_fechamento?: number
          dia_vencimento?: number
          id?: string
          limite?: number
          nome: string
          user_id: string
        }
        Update: {
          cor?: string | null
          created_at?: string
          dia_fechamento?: number
          dia_vencimento?: number
          id?: string
          limite?: number
          nome?: string
          user_id?: string
        }
        Relationships: []
      }
      community_blocks: {
        Row: {
          blocked_id: string
          blocker_id: string
          created_at: string
        }
        ComputedFields: never
        Insert: {
          blocked_id: string
          blocker_id: string
          created_at?: string
        }
        Update: {
          blocked_id?: string
          blocker_id?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_blocks_blocked_id_fkey"
            columns: ["blocked_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_blocks_blocker_id_fkey"
            columns: ["blocker_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      community_events: {
        Row: {
          created_at: string
          event_type: string
          id: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_type: string
          id?: never
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: never
        }
        Relationships: []
      }
      community_members: {
        Row: {
          anonymous_enabled: boolean
          created_at: string
          rules_accepted_at: string | null
          suspended_reason: string | null
          suspended_until: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          anonymous_enabled?: boolean
          created_at?: string
          rules_accepted_at?: string | null
          suspended_reason?: string | null
          suspended_until?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          anonymous_enabled?: boolean
          created_at?: string
          rules_accepted_at?: string | null
          suspended_reason?: string | null
          suspended_until?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      community_messages: {
        Row: {
          author_id: string
          author_name: string
          author_photo: string | null
          content: string
          created_at: string
          id: string
          image_path: string | null
          is_anonymous: boolean
          removal_reason: string | null
          removed_at: string | null
          removed_by: string | null
          reply_author_name: string | null
          reply_preview: string | null
          reply_to: string | null
          room: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          author_name: string
          author_photo?: string | null
          content: string
          created_at?: string
          id?: string
          image_path?: string | null
          is_anonymous?: boolean
          removal_reason?: string | null
          removed_at?: string | null
          removed_by?: string | null
          reply_author_name?: string | null
          reply_preview?: string | null
          reply_to?: string | null
          room?: string
        }
        Update: {
          author_id?: string
          author_name?: string
          author_photo?: string | null
          content?: string
          created_at?: string
          id?: string
          image_path?: string | null
          is_anonymous?: boolean
          removal_reason?: string | null
          removed_at?: string | null
          removed_by?: string | null
          reply_author_name?: string | null
          reply_preview?: string | null
          reply_to?: string | null
          room?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_messages_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_messages_removed_by_fkey"
            columns: ["removed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_messages_reply_to_fkey"
            columns: ["reply_to"]
            isOneToOne: false
            referencedRelation: "community_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      community_moderation_logs: {
        Row: {
          action: string
          author_id: string
          author_name: string
          created_at: string
          id: string
          message_id: string | null
          moderated_by: string
          original_content: string
          reason: string
        }
        ComputedFields: never
        Insert: {
          action: string
          author_id: string
          author_name: string
          created_at?: string
          id?: string
          message_id?: string | null
          moderated_by: string
          original_content: string
          reason: string
        }
        Update: {
          action?: string
          author_id?: string
          author_name?: string
          created_at?: string
          id?: string
          message_id?: string | null
          moderated_by?: string
          original_content?: string
          reason?: string
        }
        Relationships: []
      }
      community_reports: {
        Row: {
          created_at: string
          details: string | null
          id: string
          message_id: string
          reason: string
          reporter_id: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          details?: string | null
          id?: string
          message_id: string
          reason: string
          reporter_id: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          details?: string | null
          id?: string
          message_id?: string
          reason?: string
          reporter_id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_reports_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "community_messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_reports_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      configuracoes: {
        Row: {
          chave_pix: string
          comunidade_premium_ativa: boolean
          comunidade_premium_ativada_em: string | null
          dias_teste_gratis: number
          id: number
          mensagem_pagamento: string
          nome_recebedor: string
          tipo_chave_pix: Database["public"]["Enums"]["tipo_chave_pix"]
          updated_at: string
          valor_anual: number
          valor_mensal: number
          whatsapp_suporte: string | null
        }
        ComputedFields: never
        Insert: {
          chave_pix?: string
          comunidade_premium_ativa?: boolean
          comunidade_premium_ativada_em?: string | null
          dias_teste_gratis?: number
          id?: number
          mensagem_pagamento?: string
          nome_recebedor?: string
          tipo_chave_pix?: Database["public"]["Enums"]["tipo_chave_pix"]
          updated_at?: string
          valor_anual?: number
          valor_mensal?: number
          whatsapp_suporte?: string | null
        }
        Update: {
          chave_pix?: string
          comunidade_premium_ativa?: boolean
          comunidade_premium_ativada_em?: string | null
          dias_teste_gratis?: number
          id?: number
          mensagem_pagamento?: string
          nome_recebedor?: string
          tipo_chave_pix?: Database["public"]["Enums"]["tipo_chave_pix"]
          updated_at?: string
          valor_anual?: number
          valor_mensal?: number
          whatsapp_suporte?: string | null
        }
        Relationships: []
      }
      contas_excluidas: {
        Row: {
          created_at: string
          email: string | null
          id: string
          motivo: string | null
          purgada_em: string | null
          purge_em: string
          solicitado_em: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          id?: string
          motivo?: string | null
          purgada_em?: string | null
          purge_em: string
          solicitado_em?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: string
          motivo?: string | null
          purgada_em?: string | null
          purge_em?: string
          solicitado_em?: string
          user_id?: string
        }
        Relationships: []
      }
      contas_fixas: {
        Row: {
          categoria: string | null
          created_at: string
          dia_vencimento: number
          id: string
          mes_referencia: string | null
          nome: string
          pago: boolean
          updated_at: string
          user_id: string
          valor: number
        }
        ComputedFields: never
        Insert: {
          categoria?: string | null
          created_at?: string
          dia_vencimento: number
          id?: string
          mes_referencia?: string | null
          nome: string
          pago?: boolean
          updated_at?: string
          user_id: string
          valor: number
        }
        Update: {
          categoria?: string | null
          created_at?: string
          dia_vencimento?: number
          id?: string
          mes_referencia?: string | null
          nome?: string
          pago?: boolean
          updated_at?: string
          user_id?: string
          valor?: number
        }
        Relationships: []
      }
      despesas_notas: {
        Row: {
          categoria: string
          cnpj_emitente: string | null
          created_at: string
          data: string
          descricao: string | null
          fornecedor: string | null
          id: string
          tipo_documento: string
          user_id: string
          valor: number
        }
        ComputedFields: never
        Insert: {
          categoria: string
          cnpj_emitente?: string | null
          created_at?: string
          data: string
          descricao?: string | null
          fornecedor?: string | null
          id?: string
          tipo_documento?: string
          user_id?: string
          valor: number
        }
        Update: {
          categoria?: string
          cnpj_emitente?: string | null
          created_at?: string
          data?: string
          descricao?: string | null
          fornecedor?: string | null
          id?: string
          tipo_documento?: string
          user_id?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "despesas_notas_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      feed_comments: {
        Row: {
          author_id: string
          author_name: string
          author_photo: string | null
          content: string
          created_at: string
          id: string
          post_id: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          author_name?: string
          author_photo?: string | null
          content: string
          created_at?: string
          id?: string
          post_id: string
        }
        Update: {
          author_id?: string
          author_name?: string
          author_photo?: string | null
          content?: string
          created_at?: string
          id?: string
          post_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "feed_comments_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feed_comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "feed_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      feed_likes: {
        Row: {
          created_at: string
          post_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          post_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "feed_likes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "feed_posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feed_likes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      feed_posts: {
        Row: {
          author_id: string
          author_name: string
          author_photo: string | null
          content: string
          created_at: string
          id: string
          image_path: string
          removed_at: string | null
        }
        ComputedFields: never
        Insert: {
          author_id: string
          author_name?: string
          author_photo?: string | null
          content?: string
          created_at?: string
          id?: string
          image_path: string
          removed_at?: string | null
        }
        Update: {
          author_id?: string
          author_name?: string
          author_photo?: string | null
          content?: string
          created_at?: string
          id?: string
          image_path?: string
          removed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "feed_posts_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      feedbacks: {
        Row: {
          created_at: string
          id: string
          mensagem: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          mensagem: string
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          mensagem?: string
          user_id?: string
        }
        Relationships: []
      }
      fiscal_classifications: {
        Row: {
          classification: string
          movement_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          classification: string
          movement_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          classification?: string
          movement_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fiscal_classifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      fluxo_caixa: {
        Row: {
          categoria: string
          created_at: string
          data: string
          descricao: string | null
          id: string
          tipo: Database["public"]["Enums"]["tipo_fluxo"]
          user_id: string
          valor: number
        }
        ComputedFields: never
        Insert: {
          categoria: string
          created_at?: string
          data: string
          descricao?: string | null
          id?: string
          tipo: Database["public"]["Enums"]["tipo_fluxo"]
          user_id: string
          valor: number
        }
        Update: {
          categoria?: string
          created_at?: string
          data?: string
          descricao?: string | null
          id?: string
          tipo?: Database["public"]["Enums"]["tipo_fluxo"]
          user_id?: string
          valor?: number
        }
        Relationships: []
      }
      lancamentos: {
        Row: {
          cidade: string | null
          created_at: string
          data: string
          gaiola: string | null
          hora_fim: string | null
          hora_inicio: string | null
          id: string
          insucessos: number | null
          km_final: number | null
          km_inicial: number | null
          litros: number | null
          observacao: string | null
          pacotes: number | null
          pacotes_perdidos: number | null
          pnr: number | null
          romaneio: string | null
          trabalhou: boolean
          updated_at: string
          user_id: string
          valor_abastecimento: number | null
          valor_dia: number | null
          valor_perdidos: number | null
          valor_pnr: number | null
        }
        ComputedFields: never
        Insert: {
          cidade?: string | null
          created_at?: string
          data: string
          gaiola?: string | null
          hora_fim?: string | null
          hora_inicio?: string | null
          id?: string
          insucessos?: number | null
          km_final?: number | null
          km_inicial?: number | null
          litros?: number | null
          observacao?: string | null
          pacotes?: number | null
          pacotes_perdidos?: number | null
          pnr?: number | null
          romaneio?: string | null
          trabalhou?: boolean
          updated_at?: string
          user_id: string
          valor_abastecimento?: number | null
          valor_dia?: number | null
          valor_perdidos?: number | null
          valor_pnr?: number | null
        }
        Update: {
          cidade?: string | null
          created_at?: string
          data?: string
          gaiola?: string | null
          hora_fim?: string | null
          hora_inicio?: string | null
          id?: string
          insucessos?: number | null
          km_final?: number | null
          km_inicial?: number | null
          litros?: number | null
          observacao?: string | null
          pacotes?: number | null
          pacotes_perdidos?: number | null
          pnr?: number | null
          romaneio?: string | null
          trabalhou?: boolean
          updated_at?: string
          user_id?: string
          valor_abastecimento?: number | null
          valor_dia?: number | null
          valor_perdidos?: number | null
          valor_pnr?: number | null
        }
        Relationships: []
      }
      logs_admin: {
        Row: {
          acao: string
          data_hora: string
          detalhes: Json | null
          id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          acao: string
          data_hora?: string
          detalhes?: Json | null
          id?: string
          user_id?: string | null
        }
        Update: {
          acao?: string
          data_hora?: string
          detalhes?: Json | null
          id?: string
          user_id?: string | null
        }
        Relationships: []
      }
      manutencoes: {
        Row: {
          created_at: string
          data: string
          id: string
          km: number | null
          observacao: string | null
          tipo: Database["public"]["Enums"]["tipo_manutencao"]
          user_id: string
          valor: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data: string
          id?: string
          km?: number | null
          observacao?: string | null
          tipo: Database["public"]["Enums"]["tipo_manutencao"]
          user_id: string
          valor: number
        }
        Update: {
          created_at?: string
          data?: string
          id?: string
          km?: number | null
          observacao?: string | null
          tipo?: Database["public"]["Enums"]["tipo_manutencao"]
          user_id?: string
          valor?: number
        }
        Relationships: []
      }
      mei_das: {
        Row: {
          competencia: string
          das_pago: boolean
          receita_externa: number
          updated_at: string
          user_id: string
          valor_das: number | null
        }
        ComputedFields: never
        Insert: {
          competencia: string
          das_pago?: boolean
          receita_externa?: number
          updated_at?: string
          user_id: string
          valor_das?: number | null
        }
        Update: {
          competencia?: string
          das_pago?: boolean
          receita_externa?: number
          updated_at?: string
          user_id?: string
          valor_das?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "mei_das_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      mei_perfil: {
        Row: {
          cnae: string | null
          cnpj: string | null
          data_abertura: string | null
          razao_social: string | null
          tipo: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cnae?: string | null
          cnpj?: string | null
          data_abertura?: string | null
          razao_social?: string | null
          tipo?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          cnae?: string | null
          cnpj?: string | null
          data_abertura?: string | null
          razao_social?: string | null
          tipo?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mei_perfil_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      metas_financeiras: {
        Row: {
          created_at: string
          icone: string | null
          id: string
          nome: string
          prazo: string | null
          updated_at: string
          user_id: string
          valor_atual: number
          valor_meta: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          icone?: string | null
          id?: string
          nome: string
          prazo?: string | null
          updated_at?: string
          user_id: string
          valor_atual?: number
          valor_meta: number
        }
        Update: {
          created_at?: string
          icone?: string | null
          id?: string
          nome?: string
          prazo?: string | null
          updated_at?: string
          user_id?: string
          valor_atual?: number
          valor_meta?: number
        }
        Relationships: []
      }
      multas: {
        Row: {
          created_at: string
          data: string
          descricao: string | null
          id: string
          status: string
          user_id: string
          valor: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data: string
          descricao?: string | null
          id?: string
          status?: string
          user_id: string
          valor: number
        }
        Update: {
          created_at?: string
          data?: string
          descricao?: string | null
          id?: string
          status?: string
          user_id?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "multas_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_envios: {
        Row: {
          chave_dedup: string
          corpo: string | null
          enviado_em: string
          erro: string | null
          id: string
          sucesso: boolean
          tipo_codigo: string
          titulo: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          chave_dedup: string
          corpo?: string | null
          enviado_em?: string
          erro?: string | null
          id?: string
          sucesso?: boolean
          tipo_codigo: string
          titulo?: string | null
          user_id: string
        }
        Update: {
          chave_dedup?: string
          corpo?: string | null
          enviado_em?: string
          erro?: string | null
          id?: string
          sucesso?: boolean
          tipo_codigo?: string
          titulo?: string | null
          user_id?: string
        }
        Relationships: []
      }
      notification_preferencias: {
        Row: {
          ativo: boolean
          created_at: string
          id: string
          tipo_codigo: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          id?: string
          tipo_codigo: string
          updated_at?: string
          user_id: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          id?: string
          tipo_codigo?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_preferencias_tipo_codigo_fkey"
            columns: ["tipo_codigo"]
            isOneToOne: false
            referencedRelation: "notification_tipos"
            referencedColumns: ["codigo"]
          },
        ]
      }
      notification_tipos: {
        Row: {
          apenas_admin: boolean
          categoria: string
          codigo: string
          created_at: string
          descricao: string
          disponivel: boolean
          padrao_ativo: boolean
          titulo: string
        }
        ComputedFields: never
        Insert: {
          apenas_admin?: boolean
          categoria: string
          codigo: string
          created_at?: string
          descricao: string
          disponivel?: boolean
          padrao_ativo?: boolean
          titulo: string
        }
        Update: {
          apenas_admin?: boolean
          categoria?: string
          codigo?: string
          created_at?: string
          descricao?: string
          disponivel?: boolean
          padrao_ativo?: boolean
          titulo?: string
        }
        Relationships: []
      }
      notification_tokens: {
        Row: {
          created_at: string
          id: string
          plataforma: string
          token: string
          ultimo_uso: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          plataforma: string
          token: string
          ultimo_uso?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          plataforma?: string
          token?: string
          ultimo_uso?: string
          user_id?: string
        }
        Relationships: []
      }
      pix_enviados: {
        Row: {
          created_at: string
          data: string
          descricao: string | null
          destinatario: string | null
          id: string
          user_id: string
          valor: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data: string
          descricao?: string | null
          destinatario?: string | null
          id?: string
          user_id: string
          valor: number
        }
        Update: {
          created_at?: string
          data?: string
          descricao?: string | null
          destinatario?: string | null
          id?: string
          user_id?: string
          valor?: number
        }
        Relationships: []
      }
      pix_recebidos: {
        Row: {
          created_at: string
          data: string
          descricao: string | null
          id: string
          pagador: string | null
          user_id: string
          valor: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data: string
          descricao?: string | null
          id?: string
          pagador?: string | null
          user_id: string
          valor: number
        }
        Update: {
          created_at?: string
          data?: string
          descricao?: string | null
          id?: string
          pagador?: string | null
          user_id?: string
          valor?: number
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          excluida_em: string | null
          foto: string | null
          id: string
          meta_mensal: number
          modelo: string | null
          nome: string
          placa: string | null
          telefone: string | null
          transportadora: string | null
          updated_at: string
          veiculo: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          excluida_em?: string | null
          foto?: string | null
          id: string
          meta_mensal?: number
          modelo?: string | null
          nome?: string
          placa?: string | null
          telefone?: string | null
          transportadora?: string | null
          updated_at?: string
          veiculo?: string | null
        }
        Update: {
          created_at?: string
          email?: string | null
          excluida_em?: string | null
          foto?: string | null
          id?: string
          meta_mensal?: number
          modelo?: string | null
          nome?: string
          placa?: string | null
          telefone?: string | null
          transportadora?: string | null
          updated_at?: string
          veiculo?: string | null
        }
        Relationships: []
      }
      radar_alertas: {
        Row: {
          author_id: string
          created_at: string
          descricao: string | null
          estado: string
          expires_at: string
          id: string
          tipo: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          created_at?: string
          descricao?: string | null
          estado: string
          expires_at?: string
          id?: string
          tipo: string
        }
        Update: {
          author_id?: string
          created_at?: string
          descricao?: string | null
          estado?: string
          expires_at?: string
          id?: string
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "radar_alertas_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      radar_checkins: {
        Row: {
          bairro: string | null
          created_at: string
          expires_at: string
          lat: number
          lng: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          bairro?: string | null
          created_at?: string
          expires_at?: string
          lat: number
          lng: number
          user_id: string
        }
        Update: {
          bairro?: string | null
          created_at?: string
          expires_at?: string
          lat?: number
          lng?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "radar_checkins_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      radar_confirmacoes: {
        Row: {
          alerta_id: string
          created_at: string
          user_id: string
          voto: string
        }
        ComputedFields: never
        Insert: {
          alerta_id: string
          created_at?: string
          user_id: string
          voto: string
        }
        Update: {
          alerta_id?: string
          created_at?: string
          user_id?: string
          voto?: string
        }
        Relationships: [
          {
            foreignKeyName: "radar_confirmacoes_alerta_id_fkey"
            columns: ["alerta_id"]
            isOneToOne: false
            referencedRelation: "radar_alertas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "radar_confirmacoes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      radar_sos: {
        Row: {
          created_at: string
          detalhe: string | null
          expires_at: string
          tipo: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          detalhe?: string | null
          expires_at?: string
          tipo: string
          user_id: string
        }
        Update: {
          created_at?: string
          detalhe?: string | null
          expires_at?: string
          tipo?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "radar_sos_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      radar_sos_ajudas: {
        Row: {
          created_at: string
          helper_id: string
          sos_user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          helper_id: string
          sos_user_id: string
        }
        Update: {
          created_at?: string
          helper_id?: string
          sos_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "radar_sos_ajudas_helper_id_fkey"
            columns: ["helper_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "radar_sos_ajudas_sos_user_id_fkey"
            columns: ["sos_user_id"]
            isOneToOne: false
            referencedRelation: "radar_sos"
            referencedColumns: ["user_id"]
          },
        ]
      }
      ranking_participantes: {
        Row: {
          created_at: string
          estado: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          estado: string
          user_id: string
        }
        Update: {
          created_at?: string
          estado?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ranking_participantes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      recebimentos: {
        Row: {
          created_at: string
          data_final: string
          data_inicial: string
          data_pagamento: string
          data_recebimento: string | null
          id: string
          nome_periodo: string
          observacao: string | null
          status: Database["public"]["Enums"]["status_recebimento"]
          updated_at: string
          user_id: string
          valor_recebido: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data_final: string
          data_inicial: string
          data_pagamento: string
          data_recebimento?: string | null
          id?: string
          nome_periodo: string
          observacao?: string | null
          status?: Database["public"]["Enums"]["status_recebimento"]
          updated_at?: string
          user_id: string
          valor_recebido?: number | null
        }
        Update: {
          created_at?: string
          data_final?: string
          data_inicial?: string
          data_pagamento?: string
          data_recebimento?: string | null
          id?: string
          nome_periodo?: string
          observacao?: string | null
          status?: Database["public"]["Enums"]["status_recebimento"]
          updated_at?: string
          user_id?: string
          valor_recebido?: number | null
        }
        Relationships: []
      }
      referral_attributions: {
        Row: {
          buyer_id: string
          created_at: string
          referrer_id: string
        }
        ComputedFields: never
        Insert: {
          buyer_id: string
          created_at?: string
          referrer_id: string
        }
        Update: {
          buyer_id?: string
          created_at?: string
          referrer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "referral_attributions_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referral_attributions_referrer_id_fkey"
            columns: ["referrer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      referral_codes: {
        Row: {
          code: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code?: string
          user_id: string
        }
        Update: {
          code?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "referral_codes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      referral_commissions: {
        Row: {
          amount: number
          available_at: string
          cancelled: boolean
          created_at: string
          id: string
          payment_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          available_at?: string
          cancelled?: boolean
          created_at?: string
          id?: string
          payment_id: string
          user_id: string
        }
        Update: {
          amount?: number
          available_at?: string
          cancelled?: boolean
          created_at?: string
          id?: string
          payment_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "referral_commissions_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: true
            referencedRelation: "solicitacoes_premium"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referral_commissions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      referral_first_payments: {
        Row: {
          buyer_id: string
          confirmed_at: string
          payment_id: string
        }
        ComputedFields: never
        Insert: {
          buyer_id: string
          confirmed_at?: string
          payment_id: string
        }
        Update: {
          buyer_id?: string
          confirmed_at?: string
          payment_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "referral_first_payments_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referral_first_payments_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: true
            referencedRelation: "solicitacoes_premium"
            referencedColumns: ["id"]
          },
        ]
      }
      referral_redemptions: {
        Row: {
          amount: number
          created_at: string
          decided_at: string | null
          decided_by: string | null
          id: string
          kind: string
          payment_id: string | null
          pix_key: string | null
          plan: Database["public"]["Enums"]["plano_premium"] | null
          reason: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          id?: string
          kind: string
          payment_id?: string | null
          pix_key?: string | null
          plan?: Database["public"]["Enums"]["plano_premium"] | null
          reason?: string | null
          status?: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          id?: string
          kind?: string
          payment_id?: string | null
          pix_key?: string | null
          plan?: Database["public"]["Enums"]["plano_premium"] | null
          reason?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "referral_redemptions_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "solicitacoes_premium"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referral_redemptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      site_visits: {
        Row: {
          created_at: string
          day: string
          visitor_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          day?: string
          visitor_id: string
        }
        Update: {
          created_at?: string
          day?: string
          visitor_id?: string
        }
        Relationships: []
      }
      solicitacoes_premium: {
        Row: {
          comprovante_path: string | null
          created_at: string
          email: string | null
          id: string
          nome: string
          observacao_admin: string | null
          payment_refunded: boolean
          plano: Database["public"]["Enums"]["plano_premium"]
          referral_discount: number
          status: Database["public"]["Enums"]["status_solicitacao"]
          telefone: string | null
          updated_at: string
          user_id: string
          valor: number
        }
        ComputedFields: never
        Insert: {
          comprovante_path?: string | null
          created_at?: string
          email?: string | null
          id?: string
          nome: string
          observacao_admin?: string | null
          payment_refunded?: boolean
          plano: Database["public"]["Enums"]["plano_premium"]
          referral_discount?: number
          status?: Database["public"]["Enums"]["status_solicitacao"]
          telefone?: string | null
          updated_at?: string
          user_id: string
          valor: number
        }
        Update: {
          comprovante_path?: string | null
          created_at?: string
          email?: string | null
          id?: string
          nome?: string
          observacao_admin?: string | null
          payment_refunded?: boolean
          plano?: Database["public"]["Enums"]["plano_premium"]
          referral_discount?: number
          status?: Database["public"]["Enums"]["status_solicitacao"]
          telefone?: string | null
          updated_at?: string
          user_id?: string
          valor?: number
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      usuarios_premium: {
        Row: {
          ativo: boolean
          created_at: string
          data_inicio: string
          data_validade: string
          plano: Database["public"]["Enums"]["plano_premium"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          data_inicio?: string
          data_validade?: string
          plano?: Database["public"]["Enums"]["plano_premium"]
          updated_at?: string
          user_id: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          data_inicio?: string
          data_validade?: string
          plano?: Database["public"]["Enums"]["plano_premium"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      apagar_radar_alerta: { Args: { _alerta: string }; Returns: undefined }
      attach_referral_receipt: {
        Args: { _id: string; _path: string }
        Returns: undefined
      }
      block_community_message: {
        Args: { _message_id: string }
        Returns: undefined
      }
      cancelar_exclusao_conta: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cron_token_valido: { Args: { _token: string }; Returns: boolean }
      decide_referral_redemption: {
        Args: { _approve: boolean; _id: string; _reason: string }
        Returns: undefined
      }
      encerrar_sos: { Args: Record<PropertyKey, never>; Returns: undefined }
      fazer_checkin: {
        Args: { _bairro: string; _lat: number; _lng: number }
        Returns: string
      }
      get_community_access_status: {
        Args: Record<PropertyKey, never>
        Returns: {
          activated_at: string
          has_access: boolean
          is_admin: boolean
          premium_required: boolean
          premium_valid: boolean
          transition_days_remaining: number
          transition_ends_at: string
        }[]
      }
      get_community_messages:
        | {
            Args: Record<PropertyKey, never>
            Returns: {
              author_name: string
              author_photo: string
              content: string
              created_at: string
              id: string
              image_path: string
              is_anonymous: boolean
              is_own: boolean
              removed_at: string
              reply_author_name: string
              reply_preview: string
              reply_to: string
            }[]
          }
        | {
            Args: { _room: string }
            Returns: {
              author_name: string
              author_photo: string
              content: string
              created_at: string
              id: string
              image_path: string
              is_anonymous: boolean
              is_own: boolean
              removed_at: string
              reply_author_name: string
              reply_preview: string
              reply_to: string
            }[]
          }
      get_growth_metrics: { Args: { _days?: number }; Returns: Json }
      get_payment_info: {
        Args: Record<PropertyKey, never>
        Returns: {
          chave_pix: string
          dias_teste_gratis: number
          mensagem_pagamento: string
          nome_recebedor: string
          tipo_chave_pix: string
          valor_anual: number
          valor_mensal: number
        }[]
      }
      get_radar_alertas: {
        Args: { _estado: string }
        Returns: {
          ainda: number
          autor: string
          created_at: string
          descricao: string
          expires_at: string
          id: string
          is_own: boolean
          liberou: number
          meu_voto: string
          tipo: string
        }[]
      }
      get_radar_parceiros: {
        Args: Record<PropertyKey, never>
        Returns: {
          bairro: string
          direcao: number
          distancia_km: number
          foto: string
          is_own: boolean
          meu_expira: string
          minutos: number
          nome: string
        }[]
      }
      get_radar_sos: {
        Args: Record<PropertyKey, never>
        Returns: {
          ajudantes: number
          bairro: string
          detalhe: string
          direcao: number
          distancia_km: number
          foto: string
          id: string
          is_own: boolean
          minutos: number
          nome: string
          tipo: string
          vou_ajudar: boolean
        }[]
      }
      get_referral_wallet: { Args: Record<PropertyKey, never>; Returns: Json }
      get_weekly_ranking: {
        Args: { _estado: string }
        Returns: {
          is_own: boolean
          nome: string
          pacotes: number
          posicao: number
          taxa: number
        }[]
      }
      has_financial_premium_access: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      moderate_community_message: {
        Args: { _action: string; _message_id: string; _reason: string }
        Returns: undefined
      }
      pedir_sos: { Args: { _detalhe: string; _tipo: string }; Returns: string }
      radar_alerta_ativo: { Args: { _alerta: string }; Returns: boolean }
      record_site_visit: { Args: { _visitor: string }; Returns: undefined }
      refund_referral_payment: {
        Args: { _id: string; _reason: string }
        Returns: undefined
      }
      registrar_acesso_nao_autorizado: {
        Args: { _detalhes?: Json }
        Returns: undefined
      }
      request_referral_redemption: {
        Args: {
          _amount?: number
          _kind: string
          _pix_key?: string
          _plan?: Database["public"]["Enums"]["plano_premium"]
        }
        Returns: string
      }
      restore_entrega_pro_backup: { Args: { _backup: Json }; Returns: Json }
      sair_checkin: { Args: Record<PropertyKey, never>; Returns: undefined }
      set_community_anonymous: { Args: { _enabled: boolean }; Returns: boolean }
      solicitar_exclusao_conta: { Args: { _motivo?: string }; Returns: string }
      vou_ajudar_sos: { Args: { _id: string }; Returns: undefined }
    }
    Enums: {
      app_role: "admin" | "user"
      plano_premium: "teste" | "mensal" | "anual"
      status_recebimento: "pendente" | "recebido"
      status_solicitacao: "pendente" | "aprovado" | "recusado"
      tipo_chave_pix: "cpf" | "cnpj" | "telefone" | "email" | "aleatoria"
      tipo_fluxo: "entrada" | "saida"
      tipo_manutencao:
        | "Troca de óleo"
        | "Pneus"
        | "Freios"
        | "Suspensão"
        | "Lavagem"
        | "Mecânica"
        | "Outros"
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
    Enums: {
      app_role: ["admin", "user"],
      plano_premium: ["teste", "mensal", "anual"],
      status_recebimento: ["pendente", "recebido"],
      status_solicitacao: ["pendente", "aprovado", "recusado"],
      tipo_chave_pix: ["cpf", "cnpj", "telefone", "email", "aleatoria"],
      tipo_fluxo: ["entrada", "saida"],
      tipo_manutencao: [
        "Troca de óleo",
        "Pneus",
        "Freios",
        "Suspensão",
        "Lavagem",
        "Mecânica",
        "Outros",
      ],
    },
  },
} as const
