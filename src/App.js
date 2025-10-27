import React, { useState, useEffect, useRef } from 'react';
import logo from './logo.svg';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Authenticator, ThemeProvider, useAuthenticator } from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css';
import { fetchAuthSession, fetchUserAttributes, signOut } from 'aws-amplify/auth';

// --- API Endpoints & Auth Fetch ---

const API_BASE = 'https://v1ecqcy7qg.execute-api.us-east-1.amazonaws.com/prod';
const QA_API_ENDPOINT = `${API_BASE}/ask`;
const UPLOAD_URL_ENDPOINT = `${API_BASE}/get-upload-url`;
const SUMMARY_URL_ENDPOINT = `${API_BASE}/get-summary-urls`;
const SAVE_SESSION_ENDPOINT = `${API_BASE}/save-session`;
const SAVE_MESSAGE_ENDPOINT = `${API_BASE}/save-message`;
const GET_USER_SESSIONS_ENDPOINT = `${API_BASE}/get-user-sessions`;
const GET_CHAT_HISTORY_ENDPOINT = `${API_BASE}/get-chat-history`;

async function authFetch(url, options = {}) {
  const { tokens } = await fetchAuthSession();
  const token = tokens?.idToken?.toString();
  const headers = {
    ...options.headers,
    Authorization: `Bearer ${token}`,
  };
  return fetch(url, { ...options, headers });
}

// --- AWS AMPLIFY AUTH THEME ---

const authTheme = {
  name: 'modern-auth-theme',
  tokens: {
    colors: {
      brand: {
        primary: {
          10: { value: '#f0f8ff' },
          20: { value: '#dbeafe' },
          40: { value: '#93c5fd' },
          60: { value: '#6366f1' },
          80: { value: '#4f46e5' },
          90: { value: '#4338ca' },
          100: { value: '#3730a3' },
        },
      },
      background: {
        primary: { value: 'rgba(255, 255, 255, 0.95)' },
        secondary: { value: 'rgba(249, 250, 251, 0.8)' },
      },
      font: {
        primary: { value: '#1f2937' },
        secondary: { value: '#6b7280' },
        interactive: { value: '#4f46e5' },
      },
      border: {
        primary: { value: 'rgba(99, 102, 241, 0.2)' },
        secondary: { value: 'rgba(229, 231, 235, 0.5)' },
        focus: { value: '#6366f1' },
      },
    },
    fonts: {
      default: {
        variable: { value: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" },
        static: { value: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" },
      },
    },
    fontSizes: {
      small: { value: '0.875rem' },
      medium: { value: '1rem' },
      large: { value: '1.125rem' },
      xl: { value: '1.5rem' },
      xxl: { value: '2rem' },
    },
    fontWeights: {
      normal: { value: 400 },
      medium: { value: 500 },
      semibold: { value: 600 },
      bold: { value: 700 },
    },
    lineHeights: {
      small: { value: '1.25' },
      medium: { value: '1.5' },
      large: { value: '1.75' },
    },
    radii: {
      small: { value: '8px' },
      medium: { value: '12px' },
      large: { value: '16px' },
      xl: { value: '24px' },
    },
    space: {
      small: { value: '0.5rem' },
      medium: { value: '1rem' },
      large: { value: '1.5rem' },
      xl: { value: '2rem' },
      xxl: { value: '3rem' },
    },
  },
};

// --- ENHANCED THEME ---

const theme = {
  fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  colorPrimary: '#6366f1',
  colorPrimaryDark: '#4f46e5',
  colorSecondary: '#8b5cf6',
  colorGreen: '#10b981',
  colorGreenDark: '#059669',
  colorRed: '#ef4444',
  colorRedDark: '#dc2626',
  colorTextDark: '#1f2937',
  colorTextLight: '#374151',
  colorTextMuted: '#6b7280',
  colorBgLight: '#f9fafb',
  colorBgWhite: '#ffffff',
  colorBorder: '#e5e7eb',
  colorBorderFocus: '#d1d5db',
  colorShadow: 'rgba(0, 0, 0, 0.1)',
  colorShadowDeep: 'rgba(0, 0, 0, 0.25)',
  gradientBg: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  gradientBgAnimated: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #667eea 100%)',
  gradientBtn: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
  gradientSuccess: 'linear-gradient(135deg, #d4edda 0%, #c3e6cb 100%)',
  gradientWarn: 'linear-gradient(135deg, #fff3cd 0%, #ffeeba 100%)',
  borderRadiusSm: '8px',
  borderRadiusMd: '12px',
  borderRadiusLg: '20px',
  borderRadiusXl: '24px',
  shadowSm: '0 1px 3px rgba(0, 0, 0, 0.12), 0 1px 2px rgba(0, 0, 0, 0.24)',
  shadowMd: '0 4px 6px rgba(0, 0, 0, 0.07), 0 2px 4px rgba(0, 0, 0, 0.06)',
  shadowLg: '0 10px 25px rgba(0, 0, 0, 0.15), 0 4px 10px rgba(0, 0, 0, 0.1)',
  shadowXl: '0 20px 40px rgba(0, 0, 0, 0.1), 0 8px 20px rgba(0, 0, 0, 0.08)',
  transitionFast: 'all 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
  transitionDefault: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  transitionSlow: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
  transitionBounce: 'all 0.3s cubic-bezier(0.68, -0.55, 0.265, 1.55)',
};

// --- CUSTOM AUTH STYLES ---

const authStyles = `
  [data-amplify-authenticator] {
    min-height: 100vh;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    background-size: 400% 400%;
    animation: gradientShift 15s ease infinite;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
  }

  [data-amplify-authenticator] [data-amplify-container] {
    background: rgba(255, 255, 255, 0.95) !important;
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    border-radius: 24px !important;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1), 0 8px 20px rgba(0, 0, 0, 0.08) !important;
    border: 1px solid rgba(255, 255, 255, 0.2) !important;
    padding: 0 !important;
    max-width: 480px !important;
    width: 100% !important;
    overflow: hidden;
  }

  [data-amplify-authenticator] [data-amplify-router] {
    background: transparent !important;
    border: none !important;
  }

  [data-amplify-authenticator] [data-amplify-tabs] {
    background: rgba(99, 102, 241, 0.05);
    padding: 8px;
    border-radius: 16px;
    margin: 24px 24px 0 24px;
  }

  [data-amplify-authenticator] [role="tab"] {
    border-radius: 12px !important;
    padding: 12px 24px !important;
    font-weight: 600 !important;
    transition: all 0.3s ease !important;
  }

  [data-amplify-authenticator] [role="tab"][aria-selected="true"] {
    background: white !important;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1) !important;
    color: #4f46e5 !important;
  }

  [data-amplify-authenticator] form {
    padding: 32px 40px 40px !important;
  }

  [data-amplify-authenticator] input {
    border-radius: 12px !important;
    border: 2px solid rgba(99, 102, 241, 0.2) !important;
    padding: 12px 16px !important;
    font-size: 1rem !important;
    transition: all 0.3s ease !important;
    background: rgba(255, 255, 255, 0.9) !important;
  }

  [data-amplify-authenticator] input:focus {
    border-color: #6366f1 !important;
    box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1) !important;
    outline: none !important;
  }

  [data-amplify-authenticator] label {
    font-weight: 600 !important;
    color: #374151 !important;
    margin-bottom: 8px !important;
    font-size: 0.9rem !important;
  }

  [data-amplify-authenticator] button[type="submit"] {
    background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%) !important;
    border-radius: 12px !important;
    padding: 14px 24px !important;
    font-weight: 600 !important;
    font-size: 1rem !important;
    transition: all 0.3s ease !important;
    border: none !important;
    box-shadow: 0 4px 6px rgba(99, 102, 241, 0.3) !important;
    margin-top: 8px !important;
  }

  [data-amplify-authenticator] button[type="submit"]:hover {
    transform: translateY(-2px) !important;
    box-shadow: 0 10px 25px rgba(99, 102, 241, 0.4) !important;
  }

  [data-amplify-authenticator] button[type="submit"]:active {
    transform: translateY(0) !important;
  }

  [data-amplify-authenticator] button:not([type="submit"]) {
    border-radius: 12px !important;
    transition: all 0.3s ease !important;
  }

  [data-amplify-authenticator] [data-amplify-alert] {
    background: rgba(239, 68, 68, 0.1) !important;
    border: 1px solid rgba(239, 68, 68, 0.3) !important;
    border-radius: 12px !important;
    padding: 12px 16px !important;
    margin-bottom: 16px !important;
  }

  [data-amplify-authenticator] [data-amplify-footer] {
    padding: 20px 40px !important;
    background: rgba(99, 102, 241, 0.03) !important;
    border-top: 1px solid rgba(99, 102, 241, 0.1) !important;
  }

  [data-amplify-authenticator] h2,
  [data-amplify-authenticator] h3 {
    color: #1f2937 !important;
    font-weight: 700 !important;
    text-align: center !important;
    margin-bottom: 8px !important;
  }

  [data-amplify-authenticator] [data-amplify-text] {
    color: #6b7280 !important;
    line-height: 1.6 !important;
  }

  [data-amplify-authenticator] a {
    color: #6366f1 !important;
    font-weight: 600 !important;
    transition: all 0.2s ease !important;
  }

  [data-amplify-authenticator] a:hover {
    color: #4f46e5 !important;
    text-decoration: underline !important;
  }

  @media (max-width: 640px) {
    [data-amplify-authenticator] [data-amplify-container] {
      margin: 20px !important;
      padding: 0 !important;
    }

    [data-amplify-authenticator] form {
      padding: 24px !important;
    }

    [data-amplify-authenticator] [data-amplify-tabs] {
      margin: 16px 16px 0 16px !important;
    }
  }

  @keyframes gradientShift {
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }
`;

const globalStyles = `
  ${authStyles}

  @keyframes gradientShift {
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }
  
  @keyframes slideInUp {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  
  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.7; }
  }
  
  ::-webkit-scrollbar {
    width: 6px;
  }
  
  ::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.1);
    border-radius: 3px;
  }
  
  ::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.3);
    border-radius: 3px;
  }
  
  ::-webkit-scrollbar-thumb:hover {
    background: rgba(255, 255, 255, 0.5);
  }
`;

// --- STYLES ---

const styles = {
  appLayout: {
    display: 'flex',
    minHeight: '100vh',
    background: theme.gradientBgAnimated,
    backgroundSize: '400% 400%',
    animation: 'gradientShift 15s ease infinite',
    fontFamily: theme.fontFamily,
  },
  appLayoutMobile: {
    flexDirection: 'column',
  },
  sidebar: {
    width: '300px',
    background: 'rgba(255, 255, 255, 0.1)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    border: '1px solid rgba(255, 255, 255, 0.18)',
    borderRight: '1px solid rgba(255, 255, 255, 0.2)',
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    position: 'sticky',
    top: 0,
    flexShrink: 0,
    boxShadow: theme.shadowXl,
  },
  sidebarMobile: {
    width: '100%',
    height: 'auto',
    position: 'relative',
    borderRight: 'none',
    borderBottom: '1px solid rgba(255, 255, 255, 0.2)',
  },
  sidebarHeader: {
    padding: '24px',
    borderBottom: '1px solid rgba(255, 255, 255, 0.15)',
    background: 'rgba(255, 255, 255, 0.05)',
  },
  sidebarUserLabel: {
    fontSize: '0.75rem',
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: '6px',
    fontWeight: 500,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  sidebarUserEmail: {
    fontSize: '1rem',
    fontWeight: 600,
    color: 'rgba(255, 255, 255, 0.95)',
    marginBottom: '16px',
    wordBreak: 'break-all',
    textShadow: '0 1px 2px rgba(0, 0, 0, 0.1)',
  },
  sidebarNewSession: {
    padding: '20px',
  },
  sidebarSessionsList: {
    flex: 1,
    overflowY: 'auto',
    padding: '0 20px',
    scrollbarWidth: 'thin',
    scrollbarColor: 'rgba(255, 255, 255, 0.3) transparent',
  },
  sidebarSessionsTitle: {
    fontSize: '0.75rem',
    fontWeight: 600,
    color: 'rgba(255, 255, 255, 0.7)',
    textTransform: 'uppercase',
    marginBottom: '12px',
    letterSpacing: '0.5px',
  },
  sessionsLoading: {
    textAlign: 'center',
    padding: '24px',
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: '0.9rem',
  },
  sessionItem: {
    padding: '16px',
    marginBottom: '8px',
    background: 'rgba(255, 255, 255, 0.1)',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    border: '1px solid rgba(255, 255, 255, 0.15)',
    borderRadius: theme.borderRadiusMd,
    cursor: 'pointer',
    transition: theme.transitionDefault,
    transform: 'translateZ(0)',
    willChange: 'transform, background, box-shadow',
  },
  sessionItemHover: {
    background: 'rgba(255, 255, 255, 0.15)',
    transform: 'translateY(-2px) scale(1.02)',
    boxShadow: theme.shadowLg,
  },
  sessionItemActive: {
    background: 'rgba(255, 255, 255, 0.2)',
    borderColor: 'rgba(255, 255, 255, 0.3)',
    boxShadow: theme.shadowLg,
  },
  sessionTitle: {
    fontSize: '0.9rem',
    fontWeight: 500,
    color: 'rgba(255, 255, 255, 0.95)',
    marginBottom: '6px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  sessionMeta: {
    fontSize: '0.75rem',
    color: 'rgba(255, 255, 255, 0.7)',
  },
  mainContent: {
    flex: 1,
    padding: '40px 24px',
    overflowY: 'auto',
    height: '100vh',
  },
  mainContentMobile: {
    height: 'auto',
  },
  mainContentContainer: {
    maxWidth: '1400px',
    margin: '0 auto',
  },
  appHeader: {
    textAlign: 'center',
    marginBottom: '48px',
  },
  appHeaderH1: {
    color: theme.colorBgWhite,
    fontSize: '3rem',
    fontWeight: 700,
    margin: '0 0 12px 0',
    textShadow: '2px 2px 8px rgba(0, 0, 0, 0.3)',
    background: 'linear-gradient(135deg, #ffffff 0%, #f0f8ff 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
    letterSpacing: '-0.02em',
  },
  appHeaderP: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: '1.2rem',
    margin: 0,
    textShadow: '1px 1px 2px rgba(0, 0, 0, 0.2)',
  },
  contentGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: '32px',
  },
  panel: {
    background: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    padding: '32px',
    borderRadius: theme.borderRadiusXl,
    boxShadow: theme.shadowXl,
    border: '1px solid rgba(255, 255, 255, 0.2)',
    transition: theme.transitionDefault,
    transform: 'translateZ(0)',
    willChange: 'transform, box-shadow',
  },
  panelTitle: {
    marginTop: 0,
    fontSize: '1.5rem',
    fontWeight: 700,
    color: theme.colorTextDark,
    marginBottom: '24px',
    textShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
  },
  uploadDropzone: {
    border: `2px dashed ${theme.colorBorderFocus}`,
    borderRadius: theme.borderRadiusMd,
    padding: '24px',
    textAlign: 'center',
    marginBottom: '24px',
    background: 'rgba(99, 102, 241, 0.05)',
    transition: theme.transitionDefault,
    cursor: 'pointer',
  },
  uploadDropzoneHover: {
    borderColor: theme.colorPrimary,
    background: 'rgba(99, 102, 241, 0.1)',
    transform: 'scale(1.01)',
  },
  uploadDropzoneInput: {
    marginBottom: '12px',
    fontSize: '0.9rem',
  },
  uploadDropzoneP: {
    fontSize: '0.8rem',
    color: theme.colorTextMuted,
    margin: '12px 0 0 0',
  },
  fileListContainer: {
    marginBottom: '24px'
  },
  fileListTitle: {
    fontSize: '1rem',
    color: theme.colorTextLight,
    marginBottom: '16px',
    fontWeight: 600,
  },
  fileList: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
  },
  fileListItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px',
    background: 'rgba(99, 102, 241, 0.05)',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    marginBottom: '8px',
    borderRadius: theme.borderRadiusMd,
    border: '1px solid rgba(99, 102, 241, 0.1)',
    transition: theme.transitionDefault,
  },
  fileName: {
    fontSize: '0.9rem',
    color: theme.colorTextDark,
    flex: 1,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    marginRight: '12px',
    fontWeight: 500,
  },
  fileSize: {
    color: theme.colorTextMuted,
    marginLeft: '8px',
    fontSize: '0.8rem',
  },
  statusMessage: {
    marginTop: '24px',
    padding: '20px',
    borderRadius: theme.borderRadiusMd,
    fontSize: '0.9rem',
    whiteSpace: 'pre-line',
    color: theme.colorTextDark,
    lineHeight: 1.6,
    border: '1px solid rgba(255, 255, 255, 0.2)',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
  },
  statusMessageSuccess: {
    background: 'rgba(16, 185, 129, 0.1)',
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  statusMessageInfo: {
    background: 'rgba(245, 158, 11, 0.1)',
    borderColor: 'rgba(245, 158, 11, 0.3)',
  },
  summaryErrorPanel: {
    background: 'rgba(245, 158, 11, 0.1)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    padding: '24px',
    borderRadius: theme.borderRadiusXl,
    border: '1px solid rgba(245, 158, 11, 0.3)',
    color: theme.colorTextDark,
    boxShadow: theme.shadowLg,
  },
  messageBubbleContainer: {
    display: 'flex',
    marginBottom: '20px',
    animation: 'slideInUp 0.3s ease-out',
  },
  messageBubbleContainerUser: {
    flexDirection: 'row-reverse',
  },
  messageAvatar: {
    fontSize: '2rem',
    margin: '0 12px',
    filter: 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1))',
  },
  messageBubble: {
    padding: '16px 20px',
    borderRadius: '16px',
    maxWidth: '70%',
    boxShadow: theme.shadowMd,
    lineHeight: 1.6,
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    transition: theme.transitionDefault,
  },
  messageBubbleUser: {
    background: 'rgba(99, 102, 241, 0.9)',
    color: 'white',
    border: '1px solid rgba(255, 255, 255, 0.2)',
  },
  messageBubbleAssistant: {
    background: 'rgba(255, 255, 255, 0.9)',
    color: theme.colorTextDark,
    border: '1px solid rgba(0, 0, 0, 0.1)',
  },
  loadingBubble: {
    display: 'flex',
    marginBottom: '20px',
    animation: 'slideInUp 0.3s ease-out',
  },
  loadingBubbleInner: {
    background: 'rgba(255, 255, 255, 0.9)',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    padding: '16px 20px',
    borderRadius: '16px',
    color: theme.colorTextDark,
    border: '1px solid rgba(0, 0, 0, 0.1)',
    boxShadow: theme.shadowMd,
  },
  btn: {
    padding: '12px 24px',
    fontSize: '1rem',
    fontWeight: 600,
    border: 'none',
    borderRadius: theme.borderRadiusMd,
    cursor: 'pointer',
    transition: theme.transitionDefault,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    textDecoration: 'none',
    lineHeight: 1.5,
    transform: 'translateZ(0)',
    willChange: 'transform, box-shadow',
    position: 'relative',
    overflow: 'hidden',
  },
  btnPrimary: {
    background: theme.gradientBtn,
    color: 'white',
    boxShadow: theme.shadowMd,
    border: '1px solid rgba(255, 255, 255, 0.2)',
  },
  btnPrimaryHover: {
    transform: 'translateY(-2px) scale(1.02)',
    boxShadow: theme.shadowLg,
  },
  btnSecondary: {
    background: 'rgba(255, 255, 255, 0.9)',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    border: '1px solid rgba(0, 0, 0, 0.1)',
    color: theme.colorTextDark,
    boxShadow: theme.shadowSm,
  },
  btnGreen: {
    background: `linear-gradient(135deg, ${theme.colorGreen} 0%, ${theme.colorGreenDark} 100%)`,
    color: 'white',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    boxShadow: theme.shadowMd,
  },
  btnRed: {
    background: theme.colorRed,
    color: 'white',
    padding: '8px 16px',
    fontSize: '0.85rem',
    fontWeight: 500,
    boxShadow: theme.shadowSm,
  },
  btnSuggested: {
    background: 'rgba(255, 255, 255, 0.9)',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    border: '1px solid rgba(99, 102, 241, 0.2)',
    borderRadius: theme.borderRadiusMd,
    padding: '12px 16px',
    fontSize: '0.9rem',
    color: theme.colorTextDark,
    cursor: 'pointer',
    textAlign: 'left',
    transition: theme.transitionDefault,
    width: '100%',
    boxShadow: theme.shadowSm,
  },
  btnSuggestedHover: {
    background: 'rgba(99, 102, 241, 0.1)',
    borderColor: theme.colorPrimary,
    transform: 'translateY(-1px)',
    boxShadow: theme.shadowMd,
  },
  btnFull: {
    width: '100%',
  },
  btnDisabled: {
    background: theme.colorBorderFocus,
    color: theme.colorTextMuted,
    cursor: 'not-allowed',
    boxShadow: 'none',
    transform: 'none !important',
  },
  inputText: {
    flex: 1,
    padding: '12px 16px',
    border: '2px solid rgba(99, 102, 241, 0.2)',
    borderRadius: theme.borderRadiusMd,
    fontSize: '1rem',
    outline: 'none',
    transition: theme.transitionDefault,
    background: 'rgba(255, 255, 255, 0.9)',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
  },
  inputTextFocus: {
    borderColor: theme.colorPrimary,
    boxShadow: `0 0 0 3px rgba(99, 102, 241, 0.1)`,
  },
  inputTextDisabled: {
    background: theme.colorBgLight,
    cursor: 'not-allowed',
  },
};

// --- Custom Hook for Responsiveness ---

const useWindowSize = () => {
  const [windowSize, setWindowSize] = useState({
    width: undefined,
    height: undefined,
  });
  useEffect(() => {
    function handleResize() {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    }
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);
  return windowSize;
};

// --- Markdown Components ---

const markdownComponents = {
  h1: ({ node, ...props }) => <h1 style={{ ...styles.panelTitle, fontSize: '1.8rem', borderBottom: `2px solid ${theme.colorPrimary}`, paddingBottom: '0.5em' }} {...props} />,
  h2: ({ node, ...props }) => <h2 style={{ ...styles.panelTitle, fontSize: '1.5rem', borderBottom: `1px solid ${theme.colorBorder}`, paddingBottom: '0.3em' }} {...props} />,
  h3: ({ node, ...props }) => <h3 style={{ ...styles.panelTitle, fontSize: '1.25rem' }} {...props} />,
  p: ({ node, ...props }) => <p style={{ marginBottom: '1em', lineHeight: 1.7, color: theme.colorTextLight }} {...props} />,
  ul: ({ node, ...props }) => <ul style={{ marginBottom: '1em', paddingLeft: '1.5em' }} {...props} />,
  ol: ({ node, ...props }) => <ol style={{ marginBottom: '1em', paddingLeft: '1.5em' }} {...props} />,
  li: ({ node, ...props }) => <li style={{ marginBottom: '0.4em' }} {...props} />,
  code: ({ node, inline, ...props }) => {
    const style = {
      background: 'rgba(99, 102, 241, 0.1)',
      backdropFilter: 'blur(5px)',
      WebkitBackdropFilter: 'blur(5px)',
      padding: '0.2em 0.4em',
      borderRadius: theme.borderRadiusSm,
      fontSize: '0.9em',
      border: `1px solid rgba(99, 102, 241, 0.2)`,
    };
    return <code style={style} {...props} />;
  },
  pre: ({ node, ...props }) => <pre style={{ 
    background: 'rgba(99, 102, 241, 0.05)', 
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    border: `1px solid rgba(99, 102, 241, 0.2)`, 
    padding: '1em', 
    borderRadius: theme.borderRadiusMd, 
    overflowX: 'auto' 
  }} {...props} />,
  blockquote: ({ node, ...props }) => <blockquote style={{ 
    borderLeft: `4px solid ${theme.colorPrimary}`, 
    paddingLeft: '1em', 
    marginLeft: 0, 
    color: theme.colorTextMuted,
    background: 'rgba(99, 102, 241, 0.05)',
    padding: '1em',
    borderRadius: theme.borderRadiusSm,
  }} {...props} />,
  table: ({ node, ...props }) => <table style={{ 
    width: '100%', 
    borderCollapse: 'collapse', 
    marginBottom: '1em',
    background: 'rgba(255, 255, 255, 0.5)',
    backdropFilter: 'blur(5px)',
    WebkitBackdropFilter: 'blur(5px)',
    borderRadius: theme.borderRadiusSm,
    overflow: 'hidden',
  }} {...props} />,
  th: ({ node, ...props }) => <th style={{ 
    border: `1px solid ${theme.colorBorder}`, 
    padding: '0.75em', 
    background: 'rgba(99, 102, 241, 0.1)', 
    fontWeight: 600 
  }} {...props} />,
  td: ({ node, ...props }) => <td style={{ 
    border: `1px solid ${theme.colorBorder}`, 
    padding: '0.75em' 
  }} {...props} />,
};

// --- SIDEBAR COMPONENT ---

const Sidebar = ({
  userEmail,
  onSignOut,
  onNewSession,
  sessions,
  loadingSessions,
  activeSessionId,
  onLoadSession,
  isMobile,
}) => {
  const [hoveredItem, setHoveredItem] = useState(null);

  return (
    <aside style={{ ...styles.sidebar, ...(isMobile ? styles.sidebarMobile : {}) }}>
      <div style={styles.sidebarHeader}>
        <div style={styles.sidebarUserLabel}>Logged in as</div>
        <div style={styles.sidebarUserEmail}>{userEmail || 'Loading...'}</div>
        <button
          onClick={onSignOut}
          style={{ 
            ...styles.btn, 
            ...styles.btnSecondary, 
            ...styles.btnFull,
            background: 'rgba(255, 255, 255, 0.15)',
            color: 'rgba(255, 255, 255, 0.9)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
          }}
          onMouseEnter={(e) => {
            e.target.style.background = 'rgba(255, 255, 255, 0.25)';
            e.target.style.transform = 'translateY(-1px)';
          }}
          onMouseLeave={(e) => {
            e.target.style.background = 'rgba(255, 255, 255, 0.15)';
            e.target.style.transform = 'translateY(0)';
          }}
        >
          Logout
        </button>
      </div>

      <div style={styles.sidebarNewSession}>
        <button
          onClick={onNewSession}
          style={{ 
            ...styles.btn, 
            ...styles.btnPrimary, 
            ...styles.btnFull,
            background: 'rgba(255, 255, 255, 0.2)',
            color: 'white',
            border: '1px solid rgba(255, 255, 255, 0.3)',
          }}
          onMouseEnter={(e) => {
            e.target.style.transform = 'translateY(-2px) scale(1.02)';
            e.target.style.boxShadow = theme.shadowLg;
          }}
          onMouseLeave={(e) => {
            e.target.style.transform = 'translateY(0) scale(1)';
            e.target.style.boxShadow = theme.shadowMd;
          }}
        >
          ✨ New Analysis
        </button>
      </div>

      <div style={styles.sidebarSessionsList}>
        <div style={styles.sidebarSessionsTitle}>Previous Sessions</div>
        {loadingSessions ? (
          <div style={styles.sessionsLoading}>Loading...</div>
        ) : sessions.length === 0 ? (
          <div style={styles.sessionsLoading}>No previous sessions yet</div>
        ) : (
          sessions.map((session) => {
            const isActive = activeSessionId === session.sessionId;
            const isHovered = hoveredItem === session.sessionId;
            return (
              <div
                key={session.sessionId}
                onClick={() => onLoadSession(session)}
                style={{
                  ...styles.sessionItem,
                  ...(isActive ? styles.sessionItemActive : {}),
                  ...(isHovered && !isActive ? styles.sessionItemHover : {}),
                }}
                onMouseEnter={() => setHoveredItem(session.sessionId)}
                onMouseLeave={() => setHoveredItem(null)}
              >
                <div style={styles.sessionTitle}>{session.title}</div>
                <div style={styles.sessionMeta}>
                  📄 {session.documentNames?.length || 0} docs • 💬 {session.messageCount || 0} messages
                </div>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
};

// --- UPLOAD PANEL COMPONENT ---

const UploadPanel = ({
  files,
  onFileChange,
  onRemoveFile,
  isUploading,
  onUpload,
  message,
  sessionId,
  onGetSummary,
  loadingSummary,
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const uploadDisabled = files.length === 0 || isUploading;
  const summaryDisabled = loadingSummary;

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const droppedFiles = Array.from(e.dataTransfer.files);
    const fileEvent = { target: { files: droppedFiles } };
    onFileChange(fileEvent);
  };

  return (
    <div 
      style={styles.panel}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.boxShadow = theme.shadowXl;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = theme.shadowLg;
      }}
    >
      <h2 style={styles.panelTitle}>📤 Upload Documents</h2>

      <div 
        style={{
          ...styles.uploadDropzone,
          ...(isDragOver ? styles.uploadDropzoneHover : {}),
        }}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          type="file"
          multiple
          onChange={onFileChange}
          accept=".pdf,.png,.jpg,.jpeg"
          disabled={isUploading}
          style={styles.uploadDropzoneInput}
        />
        <p style={styles.uploadDropzoneP}>
          📁 Drag & drop files here or click to browse<br />
          Supported: PDF, PNG, JPG, JPEG
        </p>
      </div>

      {files.length > 0 && (
        <div style={styles.fileListContainer}>
          <h4 style={styles.fileListTitle}>Selected Files ({files.length}):</h4>
          <ul style={styles.fileList}>
            {files.map((file) => (
              <li key={file.name} style={styles.fileListItem}>
                <span style={styles.fileName}>
                  📄 {file.name}
                  <span style={styles.fileSize}>
                    ({(file.size / 1024).toFixed(2)} KB)
                  </span>
                </span>
                <button
                  onClick={() => onRemoveFile(file.name)}
                  disabled={isUploading}
                  style={{ 
                    ...styles.btn, 
                    ...styles.btnRed, 
                    ...(isUploading ? styles.btnDisabled : {}),
                  }}
                  onMouseEnter={(e) => !isUploading && (e.target.style.transform = 'scale(1.05)')}
                  onMouseLeave={(e) => !isUploading && (e.target.style.transform = 'scale(1)')}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <button
        onClick={onUpload}
        disabled={uploadDisabled}
        style={{
          ...styles.btn,
          ...styles.btnFull,
          ...(uploadDisabled ? styles.btnDisabled : styles.btnPrimary),
        }}
        onMouseEnter={(e) => !uploadDisabled && Object.assign(e.target.style, styles.btnPrimaryHover)}
        onMouseLeave={(e) => !uploadDisabled && (e.target.style.transform = 'translateY(0) scale(1)')}
      >
        {isUploading ? '⏳ Uploading...' : `🚀 Upload ${files.length} file(s)`}
      </button>

      {message && (
        <div
          style={{
            ...styles.statusMessage,
            ...(message.includes('✅')
              ? styles.statusMessageSuccess
              : styles.statusMessageInfo),
          }}
        >
          {message}
        </div>
      )}

      {(sessionId || message.includes('✅')) && !message.includes('Uploading...') && (
        <div style={{ marginTop: 24 }}>
          <button
            onClick={onGetSummary}
            disabled={summaryDisabled}
            style={{
              ...styles.btn,
              ...styles.btnFull,
              ...(summaryDisabled ? styles.btnDisabled : styles.btnGreen),
            }}
            onMouseEnter={(e) => !summaryDisabled && (e.target.style.transform = 'translateY(-2px) scale(1.02)')}
            onMouseLeave={(e) => !summaryDisabled && (e.target.style.transform = 'translateY(0) scale(1)')}
          >
            {loadingSummary ? '⏳ Analyzing...' : '🤖 Get AI Summary'}
          </button>
        </div>
      )}
    </div>
  );
};

// --- UNIFIED SUMMARY + CHAT PANEL ---

const SummaryChatPanel = ({
  summary,
  suggestedQuestions,
  messages,
  loadingAnswer,
  onAskQuestion,
}) => {
  const [inputQuestion, setInputQuestion] = useState('');
  const [hoveredSuggestion, setHoveredSuggestion] = useState(null);
  const [showSummary, setShowSummary] = useState(true);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loadingAnswer]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (inputQuestion.trim()) {
      onAskQuestion(inputQuestion);
      setInputQuestion('');
    }
  };

  const handleSuggestedClick = (question) => {
    onAskQuestion(question);
  };
  
  const submitDisabled = loadingAnswer || !inputQuestion.trim();

  return (
    <div style={{
      background: 'rgba(255, 255, 255, 0.95)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      borderRadius: theme.borderRadiusXl,
      boxShadow: theme.shadowXl,
      border: '1px solid rgba(255, 255, 255, 0.2)',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
      minHeight: '80vh',
    }}>
      
      {/* Header with Toggle */}
      <div style={{
        background: theme.gradientBtn,
        color: 'white',
        padding: '24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '12px',
      }}>
        <h2 style={{
          margin: 0,
          fontSize: '1.6rem',
          fontWeight: 600,
          textShadow: '0 2px 4px rgba(0, 0, 0, 0.2)',
        }}>
          📊 AI Analysis & Chat
        </h2>
        <button
          onClick={() => setShowSummary(!showSummary)}
          style={{
            background: 'rgba(255, 255, 255, 0.2)',
            border: '1px solid rgba(255, 255, 255, 0.3)',
            color: 'white',
            padding: '8px 16px',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '0.9rem',
            fontWeight: 600,
            transition: theme.transitionDefault,
          }}
          onMouseEnter={(e) => {
            e.target.style.background = 'rgba(255, 255, 255, 0.3)';
          }}
          onMouseLeave={(e) => {
            e.target.style.background = 'rgba(255, 255, 255, 0.2)';
          }}
        >
          {showSummary ? '💬 Chat Only' : '📄 Show Summary'}
        </button>
      </div>

      {/* Content Area - Scrollable */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '32px',
        background: 'rgba(249, 250, 251, 0.5)',
      }}>
        
        {/* Summary Section */}
        {showSummary && (
          <div style={{
            marginBottom: '32px',
            padding: '24px',
            background: 'rgba(255, 255, 255, 0.8)',
            borderRadius: theme.borderRadiusMd,
            border: '1px solid rgba(99, 102, 241, 0.2)',
          }}>
            <h3 style={{
              marginTop: 0,
              fontSize: '1.3rem',
              fontWeight: 700,
              color: theme.colorTextDark,
              marginBottom: '16px',
              paddingBottom: '12px',
              borderBottom: `2px solid ${theme.colorPrimary}`,
            }}>
              📝 Document Summary
            </h3>
            <ReactMarkdown components={markdownComponents} remarkPlugins={[remarkGfm]}>
              {summary}
            </ReactMarkdown>
          </div>
        )}

        {/* Suggested Questions */}
        {suggestedQuestions.length > 0 && messages.length === 0 && (
          <div style={{
            marginBottom: '24px',
            padding: '20px',
            background: 'rgba(99, 102, 241, 0.05)',
            borderRadius: theme.borderRadiusMd,
            border: '1px solid rgba(99, 102, 241, 0.2)',
          }}>
            <p style={{
              fontSize: '0.95rem',
              color: theme.colorTextLight,
              marginBottom: '12px',
              fontWeight: 600,
              margin: '0 0 12px 0',
            }}>
              💡 Suggested Questions:
            </p>
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
            }}>
              {suggestedQuestions.map((question, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSuggestedClick(question)}
                  disabled={loadingAnswer}
                  style={{
                    ...styles.btnSuggested,
                    ...(loadingAnswer ? styles.btnDisabled : {}),
                    ...(hoveredSuggestion === idx ? styles.btnSuggestedHover : {}),
                  }}
                  onMouseEnter={() => setHoveredSuggestion(idx)}
                  onMouseLeave={() => setHoveredSuggestion(null)}
                >
                  {question}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Chat Messages Section */}
        <div style={{
          padding: '20px',
          background: 'rgba(255, 255, 255, 0.6)',
          borderRadius: theme.borderRadiusMd,
          border: '1px solid rgba(99, 102, 241, 0.15)',
          minHeight: '300px',
        }}>
          <h3 style={{
            marginTop: 0,
            fontSize: '1.2rem',
            fontWeight: 700,
            color: theme.colorTextDark,
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}>
            💬 Conversation
          </h3>

          {messages.length === 0 && (
            <div style={{
              textAlign: 'center',
              color: theme.colorTextMuted,
              padding: '48px 24px',
            }}>
              <p style={{ fontSize: '1.1rem', margin: 0 }}>
                👋 Ask a question to start the conversation!
              </p>
            </div>
          )}

          {messages.map((msg, idx) => (
            <div
              key={idx}
              style={{
                ...styles.messageBubbleContainer,
                ...(msg.role === 'user' ? styles.messageBubbleContainerUser : {}),
              }}
            >
              <div style={styles.messageAvatar}>
                {msg.role === 'user' ? '👤' : '🤖'}
              </div>
              <div
                style={{
                  ...styles.messageBubble,
                  ...(msg.role === 'user'
                    ? styles.messageBubbleUser
                    : styles.messageBubbleAssistant),
                }}
              >
                {msg.role === 'assistant' ? (
                  <ReactMarkdown components={markdownComponents} remarkPlugins={[remarkGfm]}>
                    {msg.content}
                  </ReactMarkdown>
                ) : (
                  msg.content
                )}
              </div>
            </div>
          ))}

          {loadingAnswer && (
            <div style={styles.loadingBubble}>
              <div style={styles.messageAvatar}>🤖</div>
              <div style={{ ...styles.loadingBubbleInner, animation: 'pulse 1.5s ease-in-out infinite' }}>
                🔮 Thinking...
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Fixed Chat Input at Bottom */}
      <form 
        style={{
          display: 'flex',
          padding: '20px',
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          borderTop: '2px solid rgba(99, 102, 241, 0.2)',
          gap: '12px',
        }}
        onSubmit={handleSubmit}
      >
        <input
          type="text"
          value={inputQuestion}
          onChange={(e) => setInputQuestion(e.target.value)}
          placeholder="Ask a question about your documents..."
          disabled={loadingAnswer}
          style={{
            ...styles.inputText,
            ...(loadingAnswer ? styles.inputTextDisabled : {})
          }}
          onFocus={(e) => Object.assign(e.target.style, styles.inputTextFocus)}
          onBlur={(e) => {
            e.target.style.borderColor = 'rgba(99, 102, 241, 0.2)';
            e.target.style.boxShadow = 'none';
          }}
        />
        <button
          type="submit"
          disabled={submitDisabled}
          style={{
            ...styles.btn,
            ...(submitDisabled ? styles.btnDisabled : styles.btnPrimary),
          }}
          onMouseEnter={(e) => !submitDisabled && Object.assign(e.target.style, styles.btnPrimaryHover)}
          onMouseLeave={(e) => !submitDisabled && (e.target.style.transform = 'translateY(0) scale(1)')}
        >
          Send 🚀
        </button>
      </form>
    </div>
  );
};

// --- MAIN APP COMPONENT ---

function App() {
  const { user } = useAuthenticator((context) => [context.user]);
  
  const [userEmail, setUserEmail] = useState('');
  const [files, setFiles] = useState([]);
  const [message, setMessage] = useState('');
  const [sessionId, setSessionId] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const [summary, setSummary] = useState('');
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [summaryError, setSummaryError] = useState('');

  const [messages, setMessages] = useState([]);
  const [loadingAnswer, setLoadingAnswer] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [suggestedQuestions, setSuggestedQuestions] = useState([]);

  const [userSessions, setUserSessions] = useState([]);
  const [loadingSessions, setLoadingSessions] = useState(false);
  const [activeSessionId, setActiveSessionId] = useState('');

  const { width } = useWindowSize();
  const isMobile = width < 1024;

  const stripExtension = (filename) => filename.replace(/\.[^/.]+$/, "");

  useEffect(() => {
    const styleElement = document.createElement('style');
    styleElement.textContent = globalStyles;
    document.head.appendChild(styleElement);
    return () => {
      if (document.head.contains(styleElement)) {
        document.head.removeChild(styleElement);
      }
    };
  }, []);

  useEffect(() => {
    const getUserEmail = async () => {
      try {
        const attributes = await fetchUserAttributes();
        setUserEmail(attributes.email || user?.username || user?.userId || 'User');
      } catch (error) {
        console.error('Error fetching user attributes:', error);
        setUserEmail(user?.username || user?.userId || 'User');
      }
    };
    
    if (user) {
      getUserEmail();
    }
  }, [user]);

  useEffect(() => {
    if (userEmail) {
      loadUserSessions(userEmail);
    }
  }, [userEmail]);

  const resetCurrentSession = () => {
    setFiles([]);
    setMessage('');
    setSessionId('');
    setSummary('');
    setSummaryError('');
    setMessages([]);
    setShowChat(false);
    setSuggestedQuestions([]);
    setActiveSessionId('');
  };

  const loadUserSessions = async (uid) => {
    setLoadingSessions(true);
    try {
      const response = await authFetch(`${GET_USER_SESSIONS_ENDPOINT}?userId=${uid}`);
      const data = await response.json();
      if (response.ok) {
        setUserSessions(data.sessions || []);
      }
    } catch (error) {
      console.error('Error loading sessions:', error);
    } finally {
      setLoadingSessions(false);
    }
  };

  const fetchSummary = async (sid = null) => {
    const targetSessionId = sid || sessionId;
    if (!targetSessionId) {
      setSummaryError('No session ID found. Please upload documents first.');
      return;
    }
    setLoadingSummary(true);
    setSummaryError('');
    setSummary('');
    setSuggestedQuestions([]);
    try {
      const response = await authFetch(SUMMARY_URL_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: targetSessionId }),
      });
      if (!response.ok) throw new Error('Failed to get summary URLs');
      const data = await response.json();
      const summaryResponse = await fetch(data.summaryUrl);
      if (!summaryResponse.ok) {
        if (summaryResponse.status === 404 || summaryResponse.status === 403) {
          setSummaryError('⏳ Summary not ready yet. Processing usually takes 1-2 minutes. Please try again shortly.');
          return;
        }
        throw new Error('Failed to fetch summary');
      }
      const summaryText = await summaryResponse.text();
      setSummary(summaryText);
      try {
        const questionsResponse = await fetch(data.questionsUrl);
        if (questionsResponse.ok) {
          const questionsText = await questionsResponse.text();
          const questionsData = JSON.parse(questionsText);
          setSuggestedQuestions(questionsData.questions || []);
        }
      } catch {
        // Fine if none
      }
      setShowChat(true);
    } catch (err) {
      setSummaryError(`❌ Error: ${err.message}`);
    } finally {
      setLoadingSummary(false);
    }
  };

  const loadSession = async (session) => {
    resetCurrentSession();
    setActiveSessionId(session.sessionId);
    setSessionId(session.sessionId);
    await fetchSummary(session.sessionId);
    try {
      const response = await authFetch(`${GET_CHAT_HISTORY_ENDPOINT}?sessionId=${session.sessionId}`);
      const data = await response.json();
      if (response.ok && data.messages) {
        const formattedMessages = data.messages.map(msg => ({
          role: msg.role,
          content: msg.content,
        }));
        setMessages(formattedMessages);
      }
    } catch (error) {
      console.error('Error loading chat history:', error);
    }
  };

  const generateSessionId = () =>
    'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    setFiles(prevFiles => {
      const existingFileNames = new Set(prevFiles.map(f => f.name));
      const filteredNewFiles = selectedFiles.filter(f => !existingFileNames.has(f.name));
      return [...prevFiles, ...filteredNewFiles];
    });
  };

  const removeFile = (fileName) => {
    setFiles(prevFiles => prevFiles.filter(file => file.name !== fileName));
  };

  const uploadFiles = async () => {
    if (files.length === 0) {
      setMessage('Please select at least one file.');
      return;
    }
    setIsUploading(true);
    setMessage('Uploading...');
    setSummary('');
    setMessages([]);
    setShowChat(false);
    setSuggestedQuestions([]);
    const newSessionId = generateSessionId();
    setSessionId(newSessionId);
    setActiveSessionId(newSessionId);
    try {
      for (const file of files) {
        const urlResponse = await authFetch(UPLOAD_URL_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sessionId: newSessionId,
            fileName: file.name,
            fileType: file.type,
          }),
        });
        if (!urlResponse.ok) throw new Error(`Failed to get upload URL for ${file.name}`);
        const urlData = await urlResponse.json();
        const uploadUrl = urlData.uploadUrl;
        const uploadResponse = await fetch(uploadUrl, {
          method: 'PUT',
          headers: { 'Content-Type': file.type },
          body: file,
        });
        if (!uploadResponse.ok) throw new Error(`Failed to upload ${file.name}`);
      }
      const documentNames = files.map(f => f.name);

      let title = "";
      if (files.length === 1) {
        title = stripExtension(files[0].name);
      } else if (files.length > 1) {
        title = `${stripExtension(files[0].name)} + ${files.length - 1} other document${files.length - 1 > 1 ? "s" : ""}`;
      }

      await authFetch(SAVE_SESSION_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: newSessionId,
          userId: userEmail,
          documentNames,
          title,
        }),
      });
      setMessage(
        `✅ Upload successful!\n\n⏳ Your AI summary will be ready in 20-30 seconds.\n\nClick "Get AI Summary" button below to retrieve it.`
      );
      setFiles([]);
      loadUserSessions(userEmail);
    } catch (err) {
      setMessage('❌ Upload failed: ' + err.message);
    } finally {
      setIsUploading(false);
    }
  };

  const saveMessage = async (role, content) => {
    try {
      await authFetch(SAVE_MESSAGE_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: activeSessionId,
          role,
          content,
        }),
      });
    } catch { /* ignore */ }
  };

  const askQuestion = async (questionToAsk = null) => {
    const question = questionToAsk;
    if (!question.trim()) return;
    const targetSessionId = activeSessionId || sessionId;
    if (!targetSessionId) {
      alert('No session found. Please upload documents first.');
      return;
    }
    setMessages(prev => [...prev, { role: 'user', content: question }]);
    setLoadingAnswer(true);
    await saveMessage('user', question);
    try {
      const response = await authFetch(QA_API_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: targetSessionId,
          question,
        }),
      });
      const data = await response.json();
      if (response.ok) {
        setMessages(prev => [...prev, { role: 'assistant', content: data.answer }]);
        await saveMessage('assistant', data.answer);
      } else {
        setMessages(prev => [...prev, { role: 'assistant', content: `❌ Error: ${data.error || 'Failed to get answer'}` }]);
      }
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: '❌ Sorry, I encountered an error. Please try again.' }]);
    } finally {
      setLoadingAnswer(false);
    }
  };

  return (
    <div style={{ ...styles.appLayout, ...(isMobile ? styles.appLayoutMobile : {}) }}>
      <Sidebar
        userEmail={userEmail}
        onSignOut={signOut}
        onNewSession={resetCurrentSession}
        sessions={userSessions}
        loadingSessions={loadingSessions}
        activeSessionId={activeSessionId}
        onLoadSession={loadSession}
        isMobile={isMobile}
      />

      <main style={{ ...styles.mainContent, ...(isMobile ? styles.mainContentMobile : {}) }}>
        <div style={styles.mainContentContainer}>
          <header style={styles.appHeader}>
            <h1 style={styles.appHeaderH1}>
              🤖 AI Document Summarizer
            </h1>
            <p style={styles.appHeaderP}>Upload, Analyze, and Chat with Your Documents</p>
          </header>

          {!summary && !summaryError ? (
            <div style={styles.contentGrid}>
              <UploadPanel
                files={files}
                onFileChange={handleFileChange}
                onRemoveFile={removeFile}
                isUploading={isUploading}
                onUpload={uploadFiles}
                message={message}
                sessionId={sessionId}
                onGetSummary={() => fetchSummary()}
                loadingSummary={loadingSummary}
              />
            </div>
          ) : (
            <>
              {summary && (
  <div style={{
    maxWidth: '1200px',
    margin: '0 auto',
    width: '100%',
  }}>
    <SummaryChatPanel
      summary={summary}
      suggestedQuestions={suggestedQuestions}
      messages={messages}
      loadingAnswer={loadingAnswer}
      onAskQuestion={askQuestion}
    />
  </div>
)}


              {summaryError && !summary && (
                <div style={{...styles.panel, ...styles.summaryErrorPanel}}>
                  <p style={{ margin: 0 }}>{summaryError}</p>
                  <button
                    onClick={resetCurrentSession}
                    style={{
                      ...styles.btn,
                      ...styles.btnSecondary,
                      marginTop: '16px',
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.transform = 'translateY(-2px)';
                      e.target.style.boxShadow = theme.shadowMd;
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.transform = 'translateY(0)';
                      e.target.style.boxShadow = theme.shadowSm;
                    }}
                  >
                    ⬅️ Back to Upload
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}

// --- APP WRAPPER WITH AUTHENTICATION ---

function AppWrapper() {
  useEffect(() => {
    const styleElement = document.createElement('style');
    styleElement.textContent = globalStyles;
    document.head.appendChild(styleElement);
    return () => {
      if (document.head.contains(styleElement)) {
        document.head.removeChild(styleElement);
      }
    };
  }, []);

  return (
    <ThemeProvider theme={authTheme}>
      <Authenticator 
        hideSignUp={false}
        components={{
          Header: () => (
            <div style={{
              textAlign: 'center',
              padding: '32px 0 16px',
            }}>
              <h1 style={{
                fontSize: '2rem',
                fontWeight: '700',
                background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                margin: '0 0 8px',
              }}>
                🤖 AI Document Summarizer
              </h1>
              <p style={{
                color: '#6b7280',
                fontSize: '0.95rem',
                margin: 0,
              }}>
                Sign in to analyze your documents with AI
              </p>
            </div>
          ),
        }}
      >
        {({ signOut, user }) => <App />}
      </Authenticator>
    </ThemeProvider>
  );
}

export default AppWrapper;
