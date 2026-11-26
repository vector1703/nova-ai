
import { useState } from "react";
import { supabase } from "../lib/supabase";

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const result = isLogin
      ? await supabase.auth.signInWithPassword({
          email,
          password,
        })
      : await supabase.auth.signUp({
          email,
          password,
        });

    setLoading(false);

    if (result.error) {
      setError(result.error.message);
    } else if (!isLogin && !result.data.session) {
      setError("Check your email to confirm your account.");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-950 p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-8"
      >
        <h1 className="text-3xl font-bold text-center mb-2">
          Nova AI
        </h1>

        <p className="text-zinc-400 text-center mb-8">
          Your personal AI assistant
        </p>

        <h2 className="text-xl font-semibold mb-5">
          {isLogin ? "Welcome Back" : "Create Account"}
        </h2>

        <input
          type="email"
          placeholder="Email address"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full p-3 mb-4 rounded-lg bg-zinc-800 border border-zinc-700 outline-none"
        />

        <input
          type="password"
          placeholder="Password (minimum 6 characters)"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full p-3 mb-4 rounded-lg bg-zinc-800 border border-zinc-700 outline-none"
        />

        {error && (
          <p className="text-sm text-red-400 mb-4">
            {error}
          </p>
        )}

        <button
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-500 p-3 rounded-lg font-semibold disabled:opacity-50"
        >
          {loading ? "Please wait..." : isLogin ? "Login" : "Register"}
        </button>

        <p className="text-center text-sm text-zinc-400 mt-6">
          {isLogin ? "New here?" : "Already have an account?"}
          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setError("");
            }}
            className="text-blue-400 ml-2"
          >
            {isLogin ? "Create account" : "Login"}
          </button>
        </p>
      </form>
    </div>
  );
}

