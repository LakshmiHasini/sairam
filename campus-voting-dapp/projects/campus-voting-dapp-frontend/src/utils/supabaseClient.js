import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

let supabase;
try {
    if (!supabaseUrl || !supabaseAnonKey) {
        throw new Error('Supabase configuration missing');
    }
    supabase = createClient(supabaseUrl, supabaseAnonKey);
} catch (err) {
    console.error('Supabase initialization failed:', err);
    // Deeply proxy a mock object to prevent crashes on any chained calls
    const mockQuery = {
        select: () => mockQuery,
        eq: () => mockQuery,
        order: () => mockQuery,
        limit: () => mockQuery,
        single: () => Promise.resolve({ data: null, error: err }),
        insert: () => mockQuery,
        update: () => mockQuery,
        upsert: () => mockQuery,
        match: () => mockQuery,
        then: (cb) => Promise.resolve({ data: null, error: err }).then(cb)
    };
    supabase = {
        from: () => mockQuery,
        auth: {
            getSession: () => Promise.resolve({ data: { session: null } }),
            onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => { } } } })
        }
    };
}

export { supabase };
