import { useState, useTransition } from "react";
import { EyeIcon, EyeOffIcon, LoaderCircle, TriangleAlert } from "lucide-react";
import { useConfigStore } from "../../hooks/config-store";
import { useT } from "../../i18n";
import { setCustomerToken } from "../../utils/session";
import { API } from "../../services";
import { isAxiosError } from "axios";

interface IProps {
  onClickCreateAccount: () => void;
  onSuccessLogin: (token: string, phone: { phone: string, value: string }) => void;
}

const LoginSection = ({ onClickCreateAccount, onSuccessLogin }: IProps) => {
  const [form, setForm] = useState({
    phone: "",
    password: "",
  });
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, startServer] = useTransition();
  const { config } = useConfigStore();
  const t = useT();
  // Default kedua field aktif (perilaku lama) jika flag tidak diset
  const loginByPhone = config?.theme?.chatWindow?.loginByPhone ?? true;
  const loginByPassword = config?.theme?.chatWindow?.loginByPassword ?? true;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const isValidPhone = (phone: string): boolean => {
    const phoneRegex = /^(\+)?[0-9]{6,14}$/;
    return phoneRegex.test(phone.replace(/\s+/g, ''));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    setErrorMessage(null);

    if (loginByPhone && !form.phone.trim()) {
      setErrorMessage(t("auth.phone_required"));
      return;
    }

    if (loginByPhone && !isValidPhone(form.phone)) {
      setErrorMessage(t("auth.phone_invalid"));
      return;
    }

    if (loginByPassword && !form.password) {
      setErrorMessage(t("auth.password_required"));
      return;
    }

    if (loginByPassword && form.password.length < 6) {
      setErrorMessage(t("auth.password_short"));
      return;
    }

    setLoading(true);

    const payload: any = {};
    if (loginByPhone) payload.phone = form.phone.replace(/^\+/, "");
    if (loginByPassword) payload.password = form.password;

    API('axios', 'customer')({
      url: `/v1/customer/login/${config?.credentials?.username}`,
      method: 'POST',
      data: payload,
      headers: {
        "x-api-key": config?.credentials?.apiKey,
      },
    })
      .then((res) => {
        // Penolakan business-rule bisa datang dengan status 200 tanpa data/token
        if (!res.data?.data || !res.data?.token) {
          setErrorMessage(res.data?.message || t("auth.login_failed"));
          return;
        }
        startServer(() => {
          setCustomerToken(config?.credentials?.username, res.data.token);
          const phone = { phone: res.data.data.phone, value: res.data.data.phone };
          onSuccessLogin(res.data.token, phone);
        });
      })
      .catch((error) => {
        if (isAxiosError(error)) {
          const msg = error.response?.data?.message || error.response?.data?.error || error.message;
          setErrorMessage(typeof msg === 'string' ? msg : t("auth.login_failed"));
        } else {
          setErrorMessage((error as Error).message || t("auth.unexpected"));
        }
      })
      .finally(() => setLoading(false));
  };

  return (
    <div className="mimin:w-full mimin:text-gray-700">
      {config?.theme?.chatWindow.header?.avatarSrc && (
        <img
          src={config.theme.chatWindow.header.avatarSrc}
          alt="logo"
          className="mimin:w-20 mimin:aspect-[4/3] mimin:object-cover mimin:bg-gray-100 mimin:text-gray-500 mimin:text-xs mimin:mx-auto mimin:rounded-lg mimin:overflow-hidden"
        />
      )}
      <div className="mimin:space-y-2 mimin:mt-4">
        <h2 className="mimin:text-xl mimin:font-bold">{t("auth.sign_in")}</h2>
        <p className="mimin:text-gray-500">
          {t("auth.sign_in_description")}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mimin:space-y-2 mimin:mt-6">
        {loginByPhone && (
          <div className="mimin:flex mimin:flex-col mimin:gap-1">
            <label htmlFor="phone" className="mimin:font-medium">
              {t("auth.phone")}
            </label>
            <input
              type="tel"
              name="phone"
              id="phone"
              value={form.phone}
              onChange={handleChange}
              autoComplete="tel"
              placeholder={t("auth.phone_placeholder")}
              className="mimin:bg-white mimin:rounded-md mimin:p-2 mimin:focus:outline mimin:focus:outline-1"
              style={{
                border: `1px solid ${config?.theme?.chatWindow?.greating?.color || "#0096A2"}`,
                outlineColor: config?.theme?.chatWindow?.greating?.color || "#0096A2"
              }}
            />
          </div>
        )}

        {loginByPassword && (
          <div className="mimin:flex mimin:flex-col mimin:gap-1">
            <label htmlFor="password" className="mimin:font-medium">
              {t("auth.password")}
            </label>
            <div className="mimin:relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                id="password"
                value={form.password}
                onChange={handleChange}
                autoComplete="current-password"
                placeholder={t("auth.password_placeholder")}
                className="mimin:bg-white mimin:rounded-md mimin:p-2 mimin:w-full mimin:focus:outline mimin:focus:outline-1"
                style={{
                  border: `1px solid ${config?.theme?.chatWindow?.greating?.color || "#0096A2"}`,
                  outlineColor: config?.theme?.chatWindow?.greating?.color || "#0096A2"
                }}
              />
              <button
                type="button"
                className="mimin:absolute mimin:right-2.5 mimin:top-1/2 mimin:-translate-y-1/2 mimin:cursor-pointer"
                onClick={() => setShowPassword((e) => !e)}
                aria-label={showPassword ? t("auth.hide_password") : t("auth.show_password")}
              >
                {showPassword ? (
                  <EyeIcon className="mimin:w-4 mimin:h-4" />
                ) : (
                  <EyeOffIcon className="mimin:w-4 mimin:h-4" />
                )}
              </button>
            </div>
          </div>
        )}

        <div className="mimin:flex mimin:flex-col mimin:gap-4 mimin:pt-2">
          {errorMessage && (
            <div className="mimin:flex mimin:items-start mimin:gap-3 mimin:bg-[#F26075]/10 mimin:p-2 mimin:rounded-md mimin:border mimin:border-[#F26075]/20">
              <div className="mimin:flex mimin:items-start mimin:justify-center mimin:pt-1">
                <TriangleAlert className="mimin:w-4 mimin:h-4 mimin:text-[#F26075]" />
              </div>
              <p className="mimin:text-[#F26075] mimin:text-sm">{errorMessage}</p>
            </div>
          )}
          <button
            type="submit"
            disabled={loading || saving}
            className="mimin:text-white mimin:px-4 mimin:py-2 mimin:rounded-md mimin:w-full mimin:flex mimin:justify-center mimin:items-center mimin:gap-2 mimin:cursor-pointer mimin:disabled:opacity-50 mimin:disabled:cursor-not-allowed mimin:transition-opacity"
            style={{
              backgroundColor: config?.theme?.chatWindow.greating?.color || "#0096A2",
              color: config?.theme?.chatWindow.greating?.title || "white"
            }}
          >
            {(loading || saving) && <LoaderCircle className="mimin:w-4 mimin:h-4 mimin:animate-spin" />}
            {(loading || saving) ? t("auth.signing_in") : t("auth.sign_in")}
          </button>
          {config?.theme?.chatWindow.enableRegister && (
            <div className="mimin:text-sm mimin:text-center mimin:text-gray-500">
              {t("auth.no_account")}{" "}
              <button
                type="button"
                onClick={onClickCreateAccount}
                className="mimin:inline mimin:text-[#0096A2] mimin:underline mimin:cursor-pointer"
              >
                {t("auth.create_link")}
              </button>
            </div>
          )}
        </div>
      </form>
    </div>
  );
};

export default LoginSection;
