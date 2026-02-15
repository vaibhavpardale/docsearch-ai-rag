import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import OpenAI from "https://esm.sh/openai@4.20.1";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

// ---------- CHUNKING FUNCTION ----------
function splitIntoChunks(text: string, chunkSize = 1000, overlap = 200) {
  const chunks: string[] = [];
  let start = 0;

  while (start < text.length) {
    const end = start + chunkSize;
    const chunk = text.slice(start, end);
    chunks.push(chunk);
    start += chunkSize - overlap;
  }

  return chunks;
}

// ---------- MAIN FUNCTION ----------
serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { source_type, source_name, content, url } = await req.json();

    let finalContent = content || "";

    // ---------- URL INGESTION ----------
    if (source_type === "url" && url) {
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error("Failed to fetch URL");
      }

      const html = await response.text();

      finalContent = html
        .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
        .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, "")
        .replace(/<nav[\s\S]*?>[\s\S]*?<\/nav>/gi, "")
        .replace(/<footer[\s\S]*?>[\s\S]*?<\/footer>/gi, "")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim();
    }

    if (!finalContent || finalContent.length < 50) {
      throw new Error("Content too short to index");
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const openai = new OpenAI({
      apiKey: Deno.env.get("OPENAI_API_KEY"),
    });

    // ---------- INSERT DOCUMENT ----------
    const { data: document, error: docError } = await supabase
      .from("documents")
      .insert([
        {
          source_type,
          source_name,
          full_text: finalContent,
          status: "processing",
        },
      ])
      .select()
      .single();

    if (docError) throw docError;

    // ---------- SPLIT INTO CHUNKS ----------
    const chunks = splitIntoChunks(finalContent, 1000, 200);

    // ---------- EMBED EACH CHUNK ----------
    for (const chunk of chunks) {
      if (chunk.trim().length < 50) continue;

      const embeddingResponse = await openai.embeddings.create({
        model: "text-embedding-3-small",
        input: chunk,
      });

      const embedding = embeddingResponse.data[0].embedding;

      const { error: chunkError } = await supabase
        .from("chunks")
        .insert([
          {
            document_id: document.id,
            chunk_text: chunk,
            embedding,
            source_name,
          },
        ]);

      if (chunkError) throw chunkError;
    }

    // ---------- UPDATE STATUS ----------
    await supabase
      .from("documents")
      .update({ status: "indexed" })
      .eq("id", document.id);

    return new Response(
      JSON.stringify({
        success: true,
        chunks_created: chunks.length,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err.message }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
