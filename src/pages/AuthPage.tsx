import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2, Mail, Lock, User, Eye, EyeOff } from "lucide-react";

const AuthPage = () => {
  const [mode, setMode] = useState<"login" | "signup" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      toast.error(error.message === "Invalid login credentials"
        ? "Неверный email или пароль"
        : error.message);
    }
    setLoading(false);
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      toast.error("Пароль должен быть не менее 6 символов");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: displayName },
        emailRedirectTo: window.location.origin,
      },
    });
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Проверьте почту для подтверждения регистрации");
      setMode("login");
    }
    setLoading(false);
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Ссылка для сброса пароля отправлена на почту");
      setMode("login");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="w-full max-w-sm">
        {/* Logo area */}
        <div className="text-center mb-6">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center mx-auto mb-3">
            <span className="text-primary-foreground font-bold text-lg">М</span>
          </div>
          <h1 className="text-lg font-semibold text-foreground">
            {mode === "login" && "Вход в систему"}
            {mode === "signup" && "Регистрация"}
            {mode === "forgot" && "Восстановление пароля"}
          </h1>
        </div>

        <div className="bg-card border border-border rounded-lg p-5">
          <form onSubmit={mode === "login" ? handleLogin : mode === "signup" ? handleSignup : handleForgot}>
            <div className="space-y-3">
              {mode === "signup" && (
                <div>
                  <label className="text-[12px] text-muted-foreground mb-1 block">Имя</label>
                  <div className="relative">
                    <User className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Ваше имя"
                      className="ms-input w-full pl-8"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="text-[12px] text-muted-foreground mb-1 block">Email</label>
                <div className="relative">
                  <Mail className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="email@example.com"
                    className="ms-input w-full pl-8"
                    required
                  />
                </div>
              </div>

              {mode !== "forgot" && (
                <div>
                  <label className="text-[12px] text-muted-foreground mb-1 block">Пароль</label>
                  <div className="relative">
                    <Lock className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="ms-input w-full pl-8 pr-9"
                      required
                      minLength={6}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="ms-btn-primary w-full flex items-center justify-center gap-2 h-9"
              >
                {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {mode === "login" && "Войти"}
                {mode === "signup" && "Зарегистрироваться"}
                {mode === "forgot" && "Отправить ссылку"}
              </button>
            </div>
          </form>

          <div className="mt-4 text-center text-[12px] space-y-1">
            {mode === "login" && (
              <>
                <button onClick={() => setMode("forgot")} className="text-ms-link hover:underline block mx-auto">
                  Забыли пароль?
                </button>
                <p className="text-muted-foreground">
                  Нет аккаунта?{" "}
                  <button onClick={() => setMode("signup")} className="text-ms-link hover:underline">
                    Зарегистрируйтесь
                  </button>
                </p>
              </>
            )}
            {mode === "signup" && (
              <p className="text-muted-foreground">
                Уже есть аккаунт?{" "}
                <button onClick={() => setMode("login")} className="text-ms-link hover:underline">
                  Войти
                </button>
              </p>
            )}
            {mode === "forgot" && (
              <button onClick={() => setMode("login")} className="text-ms-link hover:underline">
                Вернуться к входу
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
