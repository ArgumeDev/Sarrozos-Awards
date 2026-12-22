
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Método no permitido" }),
      {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }

  try {
    const { participante_id, password } = await req.json();

    if (
      !Number.isInteger(participante_id) ||
      typeof password !== "string" ||
      password.length < 1 ||
      password.length > 128
    ) {
      return new Response(
        JSON.stringify({ error: "Datos inválidos" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

    // Cliente administrativo: únicamente se usa en el servidor.
    const admin = createClient(supabaseUrl, serviceRoleKey);

    // Buscar el correo asociado al participante.
    const { data: cuenta, error: cuentaError } = await admin
      .schema("sarrozos")
      .from("cuentas_participantes")
      .select("usuario_id")
      .eq("participante_id", participante_id)
      .maybeSingle();

    if (cuentaError || !cuenta) {
      return new Response(
        JSON.stringify({
  error: "ERROR_CUENTA",
  detalle: cuentaError?.message ?? "No se encontró una cuenta asociada a este participante"
}),        {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    // Comprobar que el participante sigue activo.
    const { data: participante } = await admin
      .schema("sarrozos")
      .from("participantes")
      .select("id")
      .eq("id", participante_id)
      .eq("activo", true)
      .maybeSingle();

    if (!participante) {
      return new Response(
        JSON.stringify({ error: "Participante o contraseña incorrectos" }),
        {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    // Obtener el correo de Auth mediante su UUID.
    const { data: usuario, error: usuarioError } =
      await admin.auth.admin.getUserById(cuenta.usuario_id);

    if (usuarioError || !usuario.user?.email) {
      return new Response(
        JSON.stringify({ error: "Participante o contraseña incorrectos" }),
        {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    // Validar contraseña con Supabase Auth.
    const authClient = createClient(supabaseUrl, anonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const { data: sessionData, error: loginError } =
      await authClient.auth.signInWithPassword({
        email: usuario.user.email,
        password,
      });

    if (loginError || !sessionData.session) {
      return new Response(
        JSON.stringify({ error: "Participante o contraseña incorrectos" }),
        {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    return new Response(
      JSON.stringify({
        session: sessionData.session,
        participante_id,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  } catch (error) {
    console.error("Error en login-participante:", error);

    return new Response(
      JSON.stringify({ error: "Error interno del servidor" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }
});
