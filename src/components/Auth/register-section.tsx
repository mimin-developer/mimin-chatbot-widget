import { EyeIcon, EyeOffIcon, LoaderCircle, TriangleAlert, Bot, MessagesSquare } from "lucide-react";
import { useEffect, useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useConfigStore } from "../../hooks/config-store";
import { useT } from "../../i18n";
import { API } from "../../services";
import { isAxiosError } from "axios";
import { isValid, format } from "date-fns";

interface IProps {
  onClickSignin: () => void;
}

interface CustomerField {
  _id: string;
  field: string;
  slug: string;
  is_required: boolean;
  data_type: "String" | "string" | "Number" | "number" | "Object" | "object" | "Date" | "date" | "Boolean" | "boolean" | "field" | "Password" | "password";
  is_hidden: boolean;
  hide?: boolean;
}

const excludedFields = [
  "otp",
  "_id",
  "__v",
  "created_by",
  "updated_by",
  "created_at",
  "updated_at",
  "deleted_at",
];

const RegisterSection = ({ onClickSignin }: IProps) => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetchingFields, setFetchingFields] = useState(true);
  const [customerFields, setCustomerFields] = useState<CustomerField[]>([]);
  const [activeTab, setActiveTab] = useState<"required" | "optional">("required");
  const { config } = useConfigStore();
  const t = useT();

  // Default kedua flag aktif (perilaku lama) jika tidak diset
  const registerByPhone = config?.theme?.chatWindow?.registerByPhone ?? true;
  const registerByPassword =
    config?.theme?.chatWindow?.registerByPassword ?? true;

  const processedFields = useMemo(() => {
    if (!Array.isArray(customerFields)) return [];

    const filtered = customerFields
      .filter(
        (field) =>
          !excludedFields.includes(field.slug) &&
          field.slug !== "is_activated" &&
          // Hidden fields excluded, UNLESS required or the password field
          (!field.is_hidden ||
            field.is_required ||
            field.data_type.toLowerCase() === "password") &&
          (registerByPhone || !field.slug.toLowerCase().includes("phone")) &&
          (registerByPassword ||
            field.data_type.toLowerCase() !== "password")
      )
      .map((field) =>
        // Password always mandatory to create an account, regardless of is_required
        field.data_type.toLowerCase() === "password"
          ? { ...field, is_required: true }
          : field
      );

    const nonPasswords = filtered.filter(
      (f) => f.data_type.toLowerCase() !== "password"
    );
    const passwords = filtered.filter(
      (f) => f.data_type.toLowerCase() === "password"
    );

    return [...nonPasswords, ...passwords];
  }, [customerFields, registerByPhone, registerByPassword]);

  const requiredFields = processedFields.filter((f) => f.is_required);
  const optionalFields = processedFields.filter((f) => !f.is_required);
  const hasPasswordField = processedFields.some(
    (f) => f.data_type.toLowerCase() === "password"
  );

  const generateDynamicSchema = (fields: CustomerField[]) => {
    const schemaObject: Record<string, any> = {};

    fields.forEach((field) => {
      const fieldName = field.slug;
      if (!field.data_type || excludedFields.includes(fieldName)) return;

      let fieldSchema;

      switch (field.data_type.toLowerCase()) {
        case "string":
          fieldSchema = z.string();
          if (field.is_required) fieldSchema = fieldSchema.min(1, t("register.field_required", { field: field.field }));
          break;
        case "number":
          fieldSchema = z.number().refine((val) => !isNaN(val), { message: t("register.field_number", { field: field.field }) });
          break;
        case "boolean":
          fieldSchema = z
            .enum(["true", "false"])
            .transform((val: string) => val === "true");
          break;
        case "object":
          fieldSchema = z.any();
          break;
        case "date":
          fieldSchema = z.preprocess(
            (val: unknown) => {
              if (val instanceof Date) return format(val, 'yyyy-MM-dd');
              if (typeof val === 'string' && val.length > 0) return val;
              return undefined;
            },
            z.string().optional()
          );
          break;
        case "password":
          fieldSchema = z.string().min(6, t("auth.password_short"));
          break;
        default:
          fieldSchema = z.any();
      }

      if (field.slug.toLowerCase().includes("phone")) {
        fieldSchema = z.string();
        if (field.is_required) {
          fieldSchema = fieldSchema.min(1, t("register.field_required", { field: field.field }));
        }
        fieldSchema = fieldSchema.refine(
          (val: string) => !val || /^\+?[0-9]{6,14}$/.test(val),
          { message: t("register.field_phone") }
        );
      }

      schemaObject[fieldName] = field.is_required
        ? fieldSchema
        : fieldSchema.optional();
    });

    if (
      registerByPassword &&
      !fields.some((f) => f.data_type.toLowerCase() === "password")
    ) {
      // Fallback: tidak ada field password dari customer-field
      schemaObject["password"] = z
        .string()
        .min(6, t("auth.password_short"));
    }

    if (registerByPassword) {
      schemaObject["confirmPassword"] = z
        .string()
        .min(1, t("register.confirm_required"));
    }
    schemaObject["acceptTerms"] = z.boolean().refine((val) => val === true, {
      message: t("register.terms_required"),
    });

    return z
      .object(schemaObject)
      .refine((data: Record<string, any>) => data.password === data.confirmPassword, {
        message: t("register.mismatch"),
        path: ["confirmPassword"],
      });
  };

  const form = useForm<Record<string, any>>({
    resolver: zodResolver(generateDynamicSchema(processedFields)),
    defaultValues: {
      acceptTerms: false,
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = form;

  useEffect(() => {
    const fetchFields = async () => {
      setFetchingFields(true);
      try {
        const res = await API("axios", "customer")({
          method: "GET",
          url: `/v1/customer-field/get-by-username/${config?.credentials?.username}`,
          headers: { 'x-api-key': config?.credentials?.apiKey },
          params: { order: "_id" },
        });
        const data = res.data?.data || [];
        setCustomerFields(data);
      } catch (error) {
        setErrorMessage(t("register.load_failed"));
      } finally {
        setFetchingFields(false);
      }
    };
    fetchFields();
  }, [config?.credentials?.username]);

  useEffect(() => {
    if (fetchingFields || !processedFields.length) return;
    processedFields.forEach((field) => {
      const type = field.data_type.toLowerCase();
      switch (type) {
        case "boolean":
          setValue(field.slug, "false");
          break;
        case "object":
          setValue(field.slug, "{}");
          break;
        case "number":
          setValue(field.slug, 0);
          break;
        default:
          setValue(field.slug, "");
      }
    });
  }, [fetchingFields, processedFields]);

  const onSubmit = async (values: Record<string, any>) => {
    setLoading(true);
    setErrorMessage(null);

    const processedValues = { ...values };
    processedFields.forEach((field) => {
      const normalizedDataType = field.data_type.toLowerCase();
      if (
        field.slug.toLowerCase().includes("phone") &&
        typeof processedValues[field.slug] === "string"
      ) {
        // Backend mengharapkan nomor tanpa "+" di depan
        processedValues[field.slug] = processedValues[field.slug].replace(/^\+/, "");
      } else if (
        normalizedDataType === "boolean" &&
        processedValues[field.slug] !== undefined
      ) {
        processedValues[field.slug] =
          processedValues[field.slug] === "true" ||
          processedValues[field.slug] === true;
      } else if (
        normalizedDataType === "object" &&
        processedValues[field.slug]
      ) {
        try {
          const parsedValue =
            typeof processedValues[field.slug] === "string"
              ? JSON.parse(processedValues[field.slug])
              : processedValues[field.slug];
          processedValues[field.slug] = parsedValue;
        } catch (e) {
          processedValues[field.slug] = processedValues[field.slug] || {};
        }
      } else if (
        normalizedDataType === "number" &&
        processedValues[field.slug] !== undefined
      ) {
        processedValues[field.slug] = Number(processedValues[field.slug]) || 0;
      } else if (normalizedDataType === "date" && processedValues[field.slug]) {
        processedValues[field.slug] = isValid(
          new Date(processedValues[field.slug])
        )
          ? processedValues[field.slug]
          : null;
      }
    });

    delete processedValues.confirmPassword;
    delete processedValues.acceptTerms;

    try {
      await API("axios", "customer")({
        method: "POST",
        url: `/v1/customer/create/${config?.credentials?.username}`,
        headers: {
          'x-api-key': config?.credentials?.apiKey,
        },
        data: { ...processedValues, is_activated: true, account_deactivated: false },
      });

      onClickSignin();
    } catch (error) {
      if (isAxiosError(error)) {
        setErrorMessage(error.response?.data?.message || t("register.failed"));
      } else {
        setErrorMessage((error as Error).message || t("auth.unexpected"));
      }
    } finally {
      setLoading(false);
    }
  };

  const mainColor = config?.theme?.chatWindow?.greating?.color || "#0096A2";

  const renderField = (field: CustomerField) => {
    const type = field.data_type.toLowerCase();
    return (
      <div key={field._id} className="mimin:flex mimin:flex-col mimin:gap-1">
        <label htmlFor={field.slug} className="mimin:text-sm mimin:font-medium">
          {field.field}
          {field.is_required && <sup className="mimin:text-destructive">*</sup>}
        </label>
        {(() => {
          switch (type) {
            case "boolean":
              return (
                <select
                  {...register(field.slug)}
                  id={field.slug}
                  className="mimin:border mimin:rounded-md mimin:p-2 mimin:focus:outline mimin:focus:outline-1 mimin:bg-white"
                  style={{ borderColor: mainColor, outlineColor: mainColor }}
                >
                  <option value="true">{t("register.yes")}</option>
                  <option value="false">{t("register.no")}</option>
                </select>
              );
            case "date":
              return (
                <input
                  {...register(field.slug)}
                  type="date"
                  id={field.slug}
                  className="mimin:border mimin:rounded-md mimin:p-2 mimin:focus:outline mimin:focus:outline-1 mimin:bg-white"
                  style={{ borderColor: mainColor, outlineColor: mainColor }}
                />
              );
            case "number":
              return (
                <input
                  {...register(field.slug, {
                    valueAsNumber: true,
                    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
                      const value = e.target.value;
                      const isNumeric = /^\d*$/.test(value);
                      if (isNumeric) {
                        setValue(field.slug, value ? Number(value) : undefined, {
                          shouldValidate: true,
                        });
                      }
                    },
                  })}
                  type="number"
                  id={field.slug}
                  placeholder={t("register.enter", { field: field.field })}
                  className="mimin:border mimin:rounded-md mimin:p-2 mimin:focus:outline mimin:focus:outline-1"
                  style={{ borderColor: mainColor, outlineColor: mainColor }}
                />
              );
            case "password":
              return (
                <div className="mimin:relative">
                  <input
                    {...register(field.slug)}
                    type={showPassword ? "text" : "password"}
                    id={field.slug}
                    autoComplete="new-password"
                    placeholder={t("register.min_password")}
                    className="mimin:border mimin:rounded-md mimin:p-2 mimin:w-full mimin:focus:outline mimin:focus:outline-1"
                    style={{ borderColor: mainColor, outlineColor: mainColor }}
                  />
                  <button
                    type="button"
                    className="mimin:absolute mimin:right-2.5 mimin:top-1/2 mimin:-translate-y-1/2 mimin:text-gray-500 mimin:cursor-pointer"
                    onClick={() => setShowPassword((e) => !e)}
                  >
                    {showPassword ? (
                      <EyeIcon className="mimin:w-4 mimin:h-4" />
                    ) : (
                      <EyeOffIcon className="mimin:w-4 mimin:h-4" />
                    )}
                  </button>
                </div>
              );
            default:
              return (
                <input
                  {...register(field.slug)}
                  type={field.slug.toLowerCase().includes("phone") ? "tel" : "text"}
                  id={field.slug}
                  placeholder={field.slug.includes("phone") ? "e.g. 08123456789" : t("register.enter", { field: field.field })}
                  className="mimin:border mimin:rounded-md mimin:p-2 mimin:focus:outline mimin:focus:outline-1"
                  style={{ borderColor: mainColor, outlineColor: mainColor }}
                />
              );
          }
        })()}
        {errors[field.slug] && (
          <p className="mimin:text-xs mimin:text-red-500">{errors[field.slug]?.message as string}</p>
        )}
      </div>
    );
  };

  if (fetchingFields) {
    return (
      <div className="mimin:flex mimin:flex-col mimin:items-center mimin:justify-center mimin:p-10 mimin:gap-3">
        <LoaderCircle className="mimin:w-8 mimin:h-8 mimin:animate-spin" style={{ color: mainColor }} />
        <p className="mimin:text-gray-500 mimin:text-sm">{t("register.loading")}</p>
      </div>
    );
  }

  return (
    <>
      <div
        className="mimin:flex mimin:justify-center mimin:items-center mimin:gap-3 mimin:w-full mimin:py-6 mimin:rounded-lg"
        style={{ backgroundColor: `${mainColor}1a` }}
      >
        <Bot className="mimin:w-10 mimin:h-10" style={{ color: mainColor }} />
        <MessagesSquare className="mimin:w-6 mimin:h-6" style={{ color: mainColor }} />
      </div>
      <div className="mimin:mt-10">
        <div className="mimin:space-y-2">
          <h2 className="mimin:text-base mimin:font-bold">{t("register.title")}</h2>
          <p className="mimin:text-sm mimin:text-gray-500">
            {t("register.description")}
          </p>
        </div>

        {optionalFields.length > 0 && (
          <div className="mimin:flex mimin:gap-2 mimin:mt-4 mimin:mb-2">
            <button
              type="button"
              onClick={() => setActiveTab("required")}
              className="mimin:px-3 mimin:py-1.5 mimin:text-sm mimin:rounded-md mimin:transition"
              style={{
                backgroundColor: activeTab === "required" ? mainColor : "transparent",
                color: activeTab === "required" ? "white" : mainColor,
                border: `1px solid ${mainColor}`,
              }}
            >
              {t("register.required_tab", { count: requiredFields.length })}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("optional")}
              className="mimin:px-3 mimin:py-1.5 mimin:text-sm mimin:rounded-md mimin:transition"
              style={{
                backgroundColor: activeTab === "optional" ? mainColor : "transparent",
                color: activeTab === "optional" ? "white" : mainColor,
                border: `1px solid ${mainColor}`,
              }}
            >
              {t("register.optional_tab", { count: optionalFields.length })}
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mimin:space-y-2 mimin:mt-4">
          {activeTab === "required" && requiredFields.map(renderField)}
          {activeTab === "optional" && optionalFields.map(renderField)}

          {registerByPassword && !hasPasswordField && (
            <div className="mimin:flex mimin:flex-col mimin:gap-1">
              <label htmlFor="password" className="mimin:text-sm mimin:font-medium">
                {t("auth.password")} <sup className="mimin:text-destructive">*</sup>
              </label>
              <div className="mimin:relative">
                <input
                  {...register("password")}
                  type={showPassword ? "text" : "password"}
                  id="password"
                  placeholder={t("register.min_password")}
                  className="mimin:border mimin:rounded-md mimin:p-2 mimin:w-full mimin:focus:outline mimin:focus:outline-1"
                  style={{ borderColor: mainColor, outlineColor: mainColor }}
                />
                <button
                  type="button"
                  className="mimin:absolute mimin:right-2.5 mimin:top-1/2 mimin:-translate-y-1/2 mimin:text-gray-500 mimin:cursor-pointer"
                  onClick={() => setShowPassword((e) => !e)}
                >
                  {showPassword ? (
                    <EyeIcon className="mimin:w-4 mimin:h-4" />
                  ) : (
                    <EyeOffIcon className="mimin:w-4 mimin:h-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mimin:text-xs mimin:text-red-500">{errors.password.message as string}</p>
              )}
            </div>
          )}

          {registerByPassword && (
            <div className="mimin:flex mimin:flex-col mimin:gap-1">
              <label htmlFor="confirmPassword" className="mimin:text-sm mimin:font-medium">
                {t("register.confirm_password")} <sup className="mimin:text-destructive">*</sup>
              </label>
              <div className="mimin:relative">
                <input
                  {...register("confirmPassword")}
                  type={showConfirmPassword ? "text" : "password"}
                  id="confirmPassword"
                  autoComplete="new-password"
                  placeholder={t("register.confirm_placeholder")}
                  className="mimin:border mimin:rounded-md mimin:p-2 mimin:w-full mimin:focus:outline mimin:focus:outline-1"
                  style={{ borderColor: mainColor, outlineColor: mainColor }}
                />
                <button
                  type="button"
                  className="mimin:absolute mimin:right-2.5 mimin:top-1/2 mimin:-translate-y-1/2 mimin:text-gray-500 mimin:cursor-pointer"
                  onClick={() => setShowConfirmPassword((e) => !e)}
                >
                  {showConfirmPassword ? (
                    <EyeIcon className="mimin:w-4 mimin:h-4" />
                  ) : (
                    <EyeOffIcon className="mimin:w-4 mimin:h-4" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="mimin:text-xs mimin:text-red-500">{errors.confirmPassword.message as string}</p>
              )}
            </div>
          )}

          <div className="mimin:flex mimin:items-start mimin:gap-3 mimin:py-2">
            <input
              {...register("acceptTerms")}
              type="checkbox"
              id="acceptTerms"
              className="mimin:mt-1 mimin:size-3.5"
              style={{ accentColor: mainColor }}
            />
            <label className="mimin:block mimin:text-xs mimin:text-gray-500" htmlFor="acceptTerms">
              {t("register.agree")}{" "}
              <a href="#" className="mimin:underline" style={{ color: mainColor }}>
                {t("register.terms")}
              </a>
            </label>
          </div>
          {errors.acceptTerms && <p className="mimin:text-xs mimin:text-red-500">{errors.acceptTerms.message as string}</p>}

          {errorMessage && (
            <div className="mimin:flex mimin:items-start mimin:gap-3 mimin:bg-[#F26075]/10 mimin:p-2 mimin:rounded-md mimin:mt-2 mimin:border mimin:border-[#F26075]/20">
              <div className="mimin:flex mimin:items-start mimin:justify-center mimin:pt-1">
                <TriangleAlert className="mimin:w-4 mimin:h-4 mimin:text-[#F26075]" />
              </div>
              <p className="mimin:text-[#F26075] mimin:text-sm">{errorMessage}</p>
            </div>
          )}

          <div className="mimin:flex mimin:flex-col mimin:gap-1 mimin:pb-6 mimin:pt-2">
            <button
              type="submit"
              className="mimin:text-white mimin:px-4 mimin:py-2 mimin:rounded-md mimin:w-full mimin:flex mimin:justify-center mimin:items-center mimin:gap-2 mimin:cursor-pointer mimin:disabled:opacity-50 mimin:disabled:cursor-not-allowed mimin:transition-opacity"
              style={{ backgroundColor: mainColor }}
              disabled={loading}
            >
              {loading && <LoaderCircle className="mimin:w-4 mimin:h-4 mimin:animate-spin" />}
              {loading ? t("register.creating") : t("register.title")}
            </button>
            <div className="mimin:text-xs mimin:text-center mimin:text-gray-500 mimin:mt-2">
              {t("register.have_account")}{" "}
              <button
                type="button"
                onClick={onClickSignin}
                className="mimin:inline mimin:underline mimin:cursor-pointer"
                style={{ color: mainColor }}
              >
                {t("register.sign_in")}
              </button>
            </div>
          </div>
        </form>
      </div>
    </>
  );
};

export default RegisterSection;
