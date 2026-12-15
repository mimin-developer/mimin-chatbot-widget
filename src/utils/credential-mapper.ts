import type { ThemeConfig } from "../types";

export interface CredentialTemplateData {
  website_id?: string;
  widget_enable_voice?: boolean;
  widget_enable_voice_ai?: boolean;
  widget_voice_ai_agent_id?: string;
  widget_icon?: string;
  widget_title?: string;
  widget_title_color?: string;
  widget_color?: string;
  widget_avatar_chatbot?: string;
  widget_chatbot_name?: string;
  widget_chatbot_description?: string;
  widget_enable_greeting?: boolean;
  widget_greeting_title?: string;
  widget_greeting_description?: string;
  widget_greeting_avatar?: string;
  widget_enable_login?: boolean;
  widget_enable_register?: boolean;
  widget_login_by_phone?: boolean;
  widget_login_by_password?: boolean;
  widget_register_by_phone?: boolean;
  widget_register_by_password?: boolean;
  widget_chatbot_text_color?: string;
  widget_chatbot_bubble_color?: string;
  widget_human_text_color?: string;
  widget_human_bubble_color?: string;
  widget_footer_text?: string;
  widget_footer_text_color?: string;
  widget_header_icon_color?: string;
  widget_button_voice_ai_color?: string;
  widget_button_refresh_color?: string;
  widget_button_close_color?: string;
  widget_chatbot_name_id?: string;
  widget_chatbot_description_id?: string;
  widget_greeting_title_id?: string;
  widget_greeting_description_id?: string;
  widget_footer_text_id?: string;
  widget_session_ended_title?: string;
  widget_session_ended_title_id?: string;
  widget_session_ended_description?: string;
  widget_session_ended_description_id?: string;
  gretting_style_layout?: string;
  chat_bg_color?: string;
  chat_text_primary?: string;
  chat_text_secondary?: string;
  border_radius_size?: string;
  enable_sound_notification_agent?: boolean;
  enable_sound_notification_bot?: boolean;
  [key: string]: unknown;
}

// Disamakan dengan halaman publik Mimin. Field yang kosong
// dibiarkan `undefined` supaya komponen memakai bawaannya sendiri.

/** Tanpa satu pun pilihan yang menyala, form login akan kosong, jadi keduanya ditampilkan. */
function loginFields(byPhone?: unknown, byPassword?: unknown) {
  const phone = byPhone === true;
  const password = byPassword === true;
  return phone || password
    ? { loginByPhone: phone, loginByPassword: password }
    : { loginByPhone: true, loginByPassword: true };
}

/** Aturan yang sama untuk pendaftaran: akun tanpa nomor dan sandi tidak bisa dipakai masuk. */
function registerFields(byPhone?: unknown, byPassword?: unknown) {
  const { loginByPhone, loginByPassword } = loginFields(byPhone, byPassword);
  return { registerByPhone: loginByPhone, registerByPassword: loginByPassword };
}

export function mapTemplateDataToTheme(t: CredentialTemplateData): ThemeConfig {
  return {
    button: {
      backgroundColor: t.widget_color,
      textColor: t.widget_title_color,
      iconSrc: t.widget_icon,
      tooltip: t.widget_title,
    },
    chatWindow: {
      isActiveCall: true,
      enableLogin: t.widget_enable_login ?? false,
      enableRegister: t.widget_enable_register ?? false,
      enableGreating: t.widget_enable_greeting ?? false,
      enableMediaUpload: true,
      ...loginFields(t.widget_login_by_phone, t.widget_login_by_password),
      ...registerFields(t.widget_register_by_phone, t.widget_register_by_password),
      header: {
        backgroundColor: t.widget_color,
        color: t.widget_header_icon_color,
        title: t.widget_chatbot_name,
        titleId: t.widget_chatbot_name_id,
        description: t.widget_chatbot_description,
        descriptionId: t.widget_chatbot_description_id,
        avatarSrc: t.widget_avatar_chatbot,
        closeColorButton: t.widget_button_close_color,
        voiceAIColorButton: t.widget_button_voice_ai_color,
        refreshColorButton: t.widget_button_refresh_color,
      },
      // Nama key tidak sama dengan fungsinya: chat_text_primary = latar area chat
      body: {
        backgroundColor: t.chat_text_primary,
        textSecondary: t.chat_text_secondary,
      },
      // chat_bg_color = latar header & strip footer
      chrome: { backgroundColor: t.chat_bg_color },
      borderRadius: t.border_radius_size,
      sound: {
        agent: t.enable_sound_notification_agent === true,
        bot: t.enable_sound_notification_bot === true,
      },
      botMessage: {
        backgroundColor: t.widget_chatbot_bubble_color,
        borderColor: t.widget_chatbot_text_color,
        textColor: t.widget_chatbot_text_color,
        iconUrl: t.widget_icon,
      },
      userMessage: {
        backgroundColor: t.widget_human_bubble_color,
        borderColor: t.widget_human_text_color,
        textColor: t.widget_human_text_color,
      },
      greating: {
        title: t.widget_greeting_title,
        titleId: t.widget_greeting_title_id,
        description: t.widget_greeting_description,
        descriptionId: t.widget_greeting_description_id,
        avatar: t.widget_greeting_avatar,
        layout: t.gretting_style_layout,
        color: t.widget_color,
      },
      textInput: {
        backgroundColor: t.widget_color,
        borderColor: t.widget_title_color,
        sendButtonColor: t.widget_color,
        footerText: t.widget_footer_text,
        footerTextId: t.widget_footer_text_id,
        footerTextColor: t.widget_footer_text_color,
      },
      sessionEnded: {
        title: t.widget_session_ended_title,
        titleId: t.widget_session_ended_title_id,
        description: t.widget_session_ended_description,
        descriptionId: t.widget_session_ended_description_id,
      },
    },
  };
}

// Fallback mapping mirrored from chat-flow-3 chatbot-ui/[username]/page.tsx
// final `if (!theme)` branch: data from /v1/account/get-widget uses field
// names WITHOUT the widget_ prefix for some keys.
export interface AccountWidgetTheme {
  widget_enable_login?: boolean;
  widget_enable_register?: boolean;
  widget_enable_greeting?: boolean;
  widget_color?: string;
  widget_chatbot_name?: string;
  widget_avatar_chatbot?: string;
  widget_greeting_title?: string;
  widget_greeting_description?: string;
  widget_greeting_avatar?: string;
  widget_title_color?: string;
  widget_icon?: string;
  header_icon_color?: string;
  chatbot_description?: string;
  button_refresh_color?: string;
  button_voice_ai_color?: string;
  chatbot_bubble_color?: string;
  chatbot_text_color?: string;
  human_bubble_color?: string;
  human_text_color?: string;
  footer_text?: string;
  footer_text_color?: string;
  enable_voice?: boolean;
  [key: string]: unknown;
}

/**
 * Respons `/v1/setting/get` dan `/v1/account/get-widget` memakai sebagian nama key
 * tanpa prefix `widget_`, jadi nama lama didahulukan lalu disamakan ke `template_data`.
 */
export function mapAccountWidgetThemeToTheme(c: AccountWidgetTheme): ThemeConfig {
  const first = (...keys: string[]) =>
    keys.map((key) => c[key]).find((value): value is string => typeof value === "string");

  const theme = mapTemplateDataToTheme({
    ...(c as CredentialTemplateData),
    widget_header_icon_color: first("header_icon_color", "widget_header_icon_color"),
    widget_chatbot_description: first("chatbot_description", "widget_chatbot_description"),
    widget_button_refresh_color: first("button_refresh_color", "widget_button_refresh_color"),
    widget_button_voice_ai_color: first("button_voice_ai_color", "widget_button_voice_ai_color"),
    widget_chatbot_bubble_color: first("chatbot_bubble_color", "widget_chatbot_bubble_color"),
    widget_chatbot_text_color: first("chatbot_text_color", "widget_chatbot_text_color"),
    widget_human_bubble_color: first("human_bubble_color", "widget_human_bubble_color"),
    widget_human_text_color: first("human_text_color", "widget_human_text_color"),
    widget_footer_text: first("footer_text", "widget_footer_text"),
    widget_footer_text_color: first("footer_text_color", "widget_footer_text_color"),
  });

  theme.button.tooltip = c.widget_chatbot_name;
  return theme;
}

/**
 * `website_id` boleh menyalakan login, tetapi tidak mematikan login yang diwajibkan
 * pengaturan agent/akun.
 */
export function keepRequiredLogin(websiteTheme: ThemeConfig, accountTheme: ThemeConfig): ThemeConfig {
  const required = accountTheme.chatWindow;
  if (!required.enableLogin) return websiteTheme;

  return {
    ...websiteTheme,
    chatWindow: {
      ...websiteTheme.chatWindow,
      enableLogin: true,
      enableRegister: required.enableRegister,
      loginByPhone: required.loginByPhone,
      loginByPassword: required.loginByPassword,
      registerByPhone: required.registerByPhone,
      registerByPassword: required.registerByPassword,
    },
  };
}
