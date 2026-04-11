import { supabase } from "../lib/supabase";
import { geminiModel } from "../lib/gemini";

interface HealthOptions {
  deep: boolean;
}

interface FeatureStatus {
  ok: boolean;
  message?: string;
}

export async function getHealthStatus(options: HealthOptions) {
  const { deep } = options;

  const supabaseStatus: FeatureStatus = {
    ok: !!process.env.SUPABASE_URL && (!!process.env.SUPABASE_ANON_KEY || !!process.env.SUPABASE_KEY),
  };

  const geminiStatus: FeatureStatus = {
    ok: !!process.env.GEMINI_API_KEY,
  };

  if (deep && supabaseStatus.ok) {
    const { error } = await supabase.from("messages").select("id").limit(1);
    if (error) {
      supabaseStatus.ok = false;
      supabaseStatus.message = error.message;
    }
  }

  if (deep && geminiStatus.ok) {
    try {
      await geminiModel.generateContent("Say 'pong'");
    } catch (err) {
      geminiStatus.ok = false;
      geminiStatus.message = err instanceof Error ? err.message : "Gemini call failed";
    }
  }

  const ok = supabaseStatus.ok && geminiStatus.ok;

  return {
    ok,
    timestamp: new Date().toISOString(),
    features: {
      supabase: supabaseStatus,
      gemini: geminiStatus,
    },
  };
}
