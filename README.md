# ChatSystem Frontend (Fe-chatsystem)

Hệ thống frontend cho ứng dụng **ChatSystem** kết nối với backend Spring Boot (REST + WebSocket STOMP, xác thực JWT).

Được xây dựng với kiến trúc **Feature-based**, **TypeScript Strict**, **Vite + React 19**, **Tailwind CSS v4** và **TanStack Query v5**.

---

## 🛠 Tech Stack

| Công nghệ | Vai trò & Mục đích |
|---|---|
| **Vite 6 + React 19 + TypeScript (Strict)** | Nền tảng SPA, build siêu tốc, strict mode an toàn tối đa |
| **Tailwind CSS v4** | Modern styling qua `@import "tailwindcss"` & `@theme`, không cần `tailwind.config.js` |
| **React Router v7** | Routing khai báo declarative, lazy loading Suspense, route guards |
| **TanStack Query v5** | Quản lý server state, cursor-based infinite query, optimistic updates |
| **Zustand v5** | Quản lý client state (auth tokens, UI state, socket status, typing, presence) |
| **react-hook-form + Zod** | Quản lý form & validation schema type-safe (`@hookform/resolvers/zod`) |
| **i18next + react-i18next** | Đa ngôn ngữ (Tiếng Việt `vi` mặc định, Tiếng Anh `en`) |
| **@stomp/stompjs** | STOMP over WebSocket client kèm exponential backoff reconnect |
| **MSW (Mock Service Worker)** | Chạy độc lập hoàn chỉnh không cần backend với fake socket event generator |
| **Vitest + Testing Library** | Unit & Component testing với providers wrapper |

---

## 📂 Kiến Trúc Thư Mục

```text
src/
├── app/                  # App setup, React Router v7 routes, Providers
├── components/
│   ├── ui/               # Re-export facade từ fe-component
│   ├── layout/           # Desktop 3 vùng: Sidebar, Main Area, RightPanel, AuthLayout
│   ├── chat/             # ConversationList, ChatHeader, MessageList, Composer, ContextMenu, Media, Thread
│   ├── group/            # CreateGroupModal, MemberList, GroupInfoPanel
│   ├── call/             # CallHistoryItem, IncomingCallDialog, CallScreen
│   ├── user/             # UserListItem, UserSearchInput
│   └── common/           # PresenceDot, ErrorBoundary, ProtectedRoute, EmptyState, Skeleton
├── features/             # Business domain: api, query hooks, mutation hooks
│   ├── auth/             # useLogin, useRegister, useRefreshToken
│   ├── conversations/    # useConversations, useCreateGroup
│   ├── messages/         # useMessages (infinite), useSendMessage (optimistic), useReaction...
│   ├── users/            # useUserSearch, useProfile
│   ├── media/            # upload.api, useUpload
│   └── calls/            # calls.api, useCallHistory
├── services/             # HTTP Axios (401 queue refresh), SocketClient, TokenStorage
├── stores/               # Zustand stores: authStore, uiStore, socketStore, typingStore...
├── schemas/              # Zod validation schemas
├── i18n/                 # i18next init & locales (vi, en)
├── lib/                  # queryClient, queryKeys, cn, dateFormat, constants
├── types/                # Domain TypeScript interfaces
├── shared/
│   └── fe-component-stub/# UI component stub (thay thế bằng fe-component khi sẵn sàng)
├── mocks/                # MSW mock handlers + fake socket
└── tests/                # Vitest setup & unit/component tests
```

---

## 🚀 Hướng Dẫn Cài Đặt & Chạy

### 1. Cài đặt dependencies
```bash
npm install
```

### 2. Cấu hình biến môi trường
Tạo file `.env` từ `.env.example`:
```bash
cp .env.example .env
```

### 3. Chạy ở môi trường Development (với Mock MSW)
```bash
npm run dev
```
Ứng dụng sẽ khởi chạy tại `http://localhost:5173`. Tài khoản thử nghiệm mặc định:
- **Email**: `admin@chatsystem.com`
- **Password**: `secretPassword123`

### 4. Kiểm tra mã nguồn (Linting)
```bash
npm run lint
```

### 5. Chạy kiểm thử tự động (Vitest)
```bash
npm run test
```

### 6. Build production
```bash
npm run build
```

---

## 🛡️ Về Thư Viện `fe-component`
Các UI component dùng chung (`Button`, `Input`, `Avatar`, `Badge`, `Modal`, `Popover`, `Tooltip`) được re-export tại `src/components/ui/index.ts`. Hiện tại đang trỏ tới stub tối giản tại `src/shared/fe-component-stub/`.

Khi package chính thức `fe-component` đã sẵn sàng, chỉ cần đổi dòng export trong `src/components/ui/index.ts`:
```ts
export * from 'fe-component';
```
Toàn bộ hệ thống sẽ tự động cập nhật mà không cần sửa đổi bất kỳ component hay page nào khác.
