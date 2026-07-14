// import { createClient } from "@supabase/supabase-js";
// import {
//   SUPABASE_URL,
//   SUPABASE_ANON_KEY,
// } from "./config";

// console.log("SUPABASE_URL:", SUPABASE_URL);
// console.log("SUPABASE_KEY:", SUPABASE_ANON_KEY);

// let supabase;

// try {
//   supabase = createClient(
//     SUPABASE_URL,
//     SUPABASE_ANON_KEY
//   );

//   console.log("✅ Supabase client created successfully");
//   console.log(supabase);

// } catch (e) {
//   console.log("❌ CREATE CLIENT ERROR");
//   console.log(e);
// }

// export { supabase };



import { createClient } from "@supabase/supabase-js";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  SUPABASE_URL,
  SUPABASE_ANON_KEY,
} from "./config";

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY,
  {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  }
);