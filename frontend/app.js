import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { API_BASE_URL, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "./config.js";

const $ = (id) => document.getElementById(id);
const supabaseReady = SUPABASE_URL.startsWith("https://") &&
  SUPABASE_PUBLISHABLE_KEY.length > 20 &&
  !SUPABASE_URL.includes("YOUR_") && !SUPABASE_PUBLISHABLE_KEY.includes("YOUR_");
const supabase = supabaseReady ? createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY) : null;

function addMessage(role, content) {
  const node = document.createElement("div");
  node.className = `message ${role}`;
  node.textContent = content;
  $("messages").appendChild(node);
  $("messages").scrollTop = $("messages").scrollHeight;
}
function setAuth(user) {
  $("auth-state").textContent = user ? `লগইন করা হয়েছে: ${user.email}` : "লগইন অথবা নতুন অ্যাকাউন্ট তৈরি করো";
  $("signup").hidden = !!user;
  $("login").hidden = !!user;
  $("logout").hidden = !user;
}
async function refreshSession() {
  if (!supabase) return;
  const { data } = await supabase.auth.getSession();
  setAuth(data.session?.user ?? null);
}
$("signup").addEventListener("click", async () => {
  if (!supabase) return alert("আগে frontend/config.js ফাইলে Supabase URL ও Publishable Key বসাও।");
  const { error } = await supabase.auth.signUp({ email: $("email").value, password: $("password").value });
  alert(error ? error.message : "Signup request পাঠানো হয়েছে। ইমেইল verification লাগতে পারে।");
  await refreshSession();
});
$("login").addEventListener("click", async () => {
  if (!supabase) return alert("আগে frontend/config.js ফাইলে Supabase URL ও Publishable Key বসাও।");
  const { error } = await supabase.auth.signInWithPassword({ email: $("email").value, password: $("password").value });
  if (error) alert(error.message);
  await refreshSession();
});
$("logout").addEventListener("click", async () => {
  if (supabase) await supabase.auth.signOut();
  setAuth(null);
});
if (supabase) {
  refreshSession();
  supabase.auth.onAuthStateChange((_event, session) => setAuth(session?.user ?? null));
}

$("chat-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const prompt = $("prompt").value.trim();
  if (!prompt) return;
  addMessage("user", prompt);
  $("prompt").value = "";
  $("send").disabled = true;
  $("chat-status").textContent = "উত্তর তৈরি হচ্ছে...";
  try {
    if (!API_BASE_URL.startsWith("https://") && !API_BASE_URL.startsWith("http://")) {
      throw new Error("frontend/config.js ফাইলে Render Backend URL বসাও।");
    }
    const response = await fetch(`${API_BASE_URL}/api/chat`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: prompt })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Backend request failed");
    addMessage("assistant", data.reply);
    $("chat-status").textContent = "সম্পন্ন";
  } catch (error) {
    addMessage("assistant", `সমস্যা: ${error.message}`);
    $("chat-status").textContent = "Backend/API configuration পরীক্ষা করো।";
  } finally { $("send").disabled = false; }
});
