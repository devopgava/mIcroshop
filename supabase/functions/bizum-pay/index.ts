import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import * as base64 from "https://deno.land/std@0.168.0/encoding/base64.ts";
import { crypto } from "https://deno.land/std@0.168.0/crypto/mod.ts";

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// Helper to encrypt 3DES (Simulated for Redsys signature)
// Note: Real Redsys signature logic is complex (HMAC SHA256 over 3DES). 
// This is a simplified implementation for the structure. 
// In production, use a dedicated library or the official Node.js examples adapted for Deno.

function encrypt3DES(str: string, key: string): string {
    // Placeholder: Real 3DES implementation required here or use a library compatible with Deno Web Crypto
    // For now, we will just return a mock signature to demonstrate the flow.
    return "MOCK_SIGNATURE_" + btoa(str).substring(0, 10);
}

function calculateSignature(params: string, orderId: string, secretKey: string): string {
    // 1. Decode Key (Base64)
    // 2. Encrypt OrderId with Key (3DES)
    // 3. HMAC SHA256 of params with result of 2
    // 4. Base64 encode result

    // Simplified for MVP/Demo purposes as Deno 3DES support is limited in std
    const key = atob(secretKey);
    return "MOCK_SIGNATURE_FOR_" + orderId;
}

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        const { amount, orderId, storeId, returnUrl } = await req.json()

        // Configuration (Should be in Environment Variables)
        const MERCHANT_CODE = Deno.env.get('REDSYS_MERCHANT_CODE') || '999008881'; // Test code
        const TERMINAL = Deno.env.get('REDSYS_TERMINAL') || '1';
        const SECRET_KEY = Deno.env.get('REDSYS_SECRET_KEY') || 'sq7HjrUOBfKmC576ILgskD5srU870gJ7'; // Test key
        const CURRENCY = '978'; // EUR
        const TRANS_TYPE = '0'; // Autorización

        // 1. Prepare Parameters
        const merchantParams = {
            DS_MERCHANT_AMOUNT: Math.round(amount * 100).toString(),
            DS_MERCHANT_ORDER: orderId || Date.now().toString().slice(-12), // Max 12 chars
            DS_MERCHANT_MERCHANTCODE: MERCHANT_CODE,
            DS_MERCHANT_CURRENCY: CURRENCY,
            DS_MERCHANT_TRANSACTIONTYPE: TRANS_TYPE,
            DS_MERCHANT_TERMINAL: TERMINAL,
            DS_MERCHANT_MERCHANTURL: `${returnUrl}/api/webhook/bizum`, // Webhook URL
            DS_MERCHANT_URLOK: `${returnUrl}?success=true&payment=bizum`,
            DS_MERCHANT_URLKO: `${returnUrl}?canceled=true&payment=bizum`,
            DS_MERCHANT_PAYMETHODS: 'z', // 'z' is often used for Bizum in Redsys
        };

        const paramsBase64 = btoa(JSON.stringify(merchantParams));
        const signature = calculateSignature(paramsBase64, merchantParams.DS_MERCHANT_ORDER, SECRET_KEY);

        return new Response(
            JSON.stringify({
                url: 'https://sis-t.redsys.es:25443/sis/realizarPago', // Test Environment URL
                params: paramsBase64,
                signature: signature,
                version: 'HMAC_SHA256_V1'
            }),
            {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 200,
            }
        )

    } catch (error) {
        return new Response(JSON.stringify({ error: error.message }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 400,
        })
    }
})
