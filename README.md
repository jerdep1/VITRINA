# VitrinaBCV — Catálogos digitales con tasa BCV y pedidos por WhatsApp

Micro-SaaS multi-rubro para comercios en Venezuela (ropa, tecnología, alimentos, ferretería, repuestos, mayoristas).

## Puesta en marcha

1. **Instalar dependencias:**
   ```bash
   npm install
   ```

2. **Configurar Supabase:**
   - Crea un proyecto en Supabase.
   - Ejecuta el contenido de `supabase/schema.sql` en el **SQL Editor** de Supabase (crea tablas `stores`, `products`, `exchange_rates`, políticas RLS y el bucket público `store-assets`).

3. **Variables de entorno:**
   - Copia `.env.example` a `.env.local` y completa:
     - `NEXT_PUBLIC_SUPABASE_URL`
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
     - `SUPABASE_SERVICE_ROLE_KEY`
     - `GEMINI_API_KEY`
     - `CRON_SECRET`

4. **Ejecutar en desarrollo:**
   ```bash
   npm run dev
   ```

## Personalizar marca del SaaS
Edita el nombre y color por defecto en `src/config/brand.ts`.

## Cron diario de tasa BCV
`vercel.json` incluye la programación diaria (`0 13 * * *` UTC) hacia `/api/cron/bcv` con autenticación por cabecera `Authorization: Bearer <CRON_SECRET>`.
