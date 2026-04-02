# chat-ui

Chat UI riutilizzabile per qualsiasi progetto Next.js con streaming AI.

## Struttura

```
chat-ui/
├── components/
│   ├── ChatPage.tsx          # Layout principale (sidebar + header + messaggi + input)
│   ├── ChatInput.tsx         # Input con file upload e drag & drop
│   ├── MessageBubble.tsx     # Bubble messaggi con markdown, edit, copy, feedback
│   ├── MessageList.tsx       # Lista messaggi con scroll, thinking bar, regenerate
│   ├── ConversationSidebar.tsx # Sidebar con gruppi temporali e ricerca
│   ├── prompt-kit/           # Componenti prompt-kit (open source, MIT)
│   │   ├── code-block.tsx    # Syntax highlight con shiki
│   │   ├── markdown.tsx      # Markdown memoizzato per streaming
│   │   ├── thinking-bar.tsx  # Shimmer "Sto pensando..."
│   │   ├── scroll-button.tsx # Bottone scroll-to-bottom
│   │   ├── feedback-bar.tsx  # Thumbs up/down
│   │   ├── loader.tsx        # 12 varianti loader
│   │   ├── message.tsx       # Message + MessageContent + MessageActions
│   │   ├── prompt-input.tsx  # PromptInput avanzato
│   │   ├── chat-container.tsx
│   │   ├── chain-of-thought.tsx
│   │   ├── response-stream.tsx
│   │   ├── source.tsx
│   │   ├── steps.tsx
│   │   ├── system-message.tsx
│   │   ├── tool.tsx
│   │   ├── reasoning.tsx
│   │   ├── file-upload.tsx
│   │   ├── image.tsx
│   │   ├── jsx-preview.tsx
│   │   └── text-shimmer.tsx
│   └── ui/                   # Componenti shadcn/ui
│       ├── button.tsx
│       ├── dropdown-menu.tsx
│       ├── tooltip.tsx
│       ├── avatar.tsx
│       ├── collapsible.tsx
│       ├── hover-card.tsx
│       ├── textarea.tsx
│       └── sidebar.tsx
├── hooks/
│   └── useStreamChat.ts      # Hook streaming con regenerate, edit, stop
└── lib/
    └── utils.ts              # cn() utility

```

## Dipendenze npm necessarie

```json
{
  "dependencies": {
    "@radix-ui/react-avatar": "^1.x",
    "@radix-ui/react-collapsible": "^1.x",
    "@radix-ui/react-dropdown-menu": "^2.x",
    "@radix-ui/react-hover-card": "^1.x",
    "@radix-ui/react-slot": "^1.x",
    "@radix-ui/react-tooltip": "^1.x",
    "class-variance-authority": "^0.7.x",
    "clsx": "^2.x",
    "date-fns": "^4.x",
    "lucide-react": "^1.x",
    "marked": "^17.x",
    "react-markdown": "^10.x",
    "remark-breaks": "^4.x",
    "remark-gfm": "^4.x",
    "shiki": "^4.x",
    "sonner": "^2.x",
    "tailwind-merge": "^3.x"
  }
}
```

## Come usarlo in un nuovo progetto

### 1. Copia le cartelle
```
components/  →  src/components/
hooks/       →  src/hooks/
lib/         →  src/lib/
```

### 2. Configura Tailwind
Aggiungi le variabili CSS in `globals.css` (dark mode, colori shadcn, keyframes).
Configura `tailwind.config.ts` con i token colore HSL.

### 3. Crea la route API `/api/chat`
Il hook `useStreamChat` si aspetta un endpoint POST che:
- Riceve `{ messages, newMessage, attachments, conversationId, agentId }`
- Risponde con uno **stream di testo** (text/plain)
- Imposta header `X-Conversation-Id` alla prima risposta (nuova conversazione)

Funziona con qualsiasi provider AI (Anthropic, OpenAI, Groq, ecc.) tramite Vercel AI SDK:
```ts
// Esempio con OpenAI
const result = streamText({ model: openai("gpt-4o"), messages })
return result.toTextStreamResponse()

// Esempio con Anthropic
const result = streamText({ model: anthropic("claude-sonnet-4-6"), messages })
return result.toTextStreamResponse()
```

### 4. Monta ChatPage
```tsx
<ChatPage
  agentId="my-agent"
  agentName="Il mio assistente"
  agentIcon="🤖"
  placeholder="Scrivi un messaggio..."
  experienceId="exp-1"
  initialConversations={[]}
  tokensUsed={0}
  tokensLimit={100000}
  plan="pro"
/>
```

## Feature incluse

- Streaming AI con cursore animato durante la risposta
- Markdown completo (titoli, liste, tabelle, codice con syntax highlight)
- Sidebar conversazioni raggruppate per data (Oggi / Ieri / 7 giorni / 30 giorni)
- Ricerca conversazioni in tempo reale
- Rename e delete conversazioni
- Upload file (PDF, immagini, testo) con drag & drop
- Edit messaggi utente (ri-genera la risposta)
- Regenerate ultima risposta
- Stop generazione
- Thinking bar animata
- Scroll-to-bottom automatico
- Feedback thumbs up/down
- Toast notifications (sonner)
- Dark mode nativa

## Licenza componenti

- **Chat components** (ChatPage, ChatInput, ecc.): liberi da usare
- **prompt-kit**: MIT — https://github.com/ibelick/prompt-kit
- **shadcn/ui**: MIT — https://ui.shadcn.com
