# Rolê do dia 🗺️

Workflow do [n8n](https://n8n.io) que todo dia às 8h sugere um roteiro de passeio em **Porto Alegre**: escolhe 3 lugares de acordo com o clima e manda a sugestão no **Telegram**.

Inspirado no app PorAI.

## Como funciona

```
Todo dia às 8h → Clima de hoje → Lugares no OpenStreetMap → Filtrar e sortear → Gemini escolhe → Montar mensagem → Telegram
```

| Etapa | O que faz |
|---|---|
| **Todo dia às 8h** | Gatilho agendado (Schedule Trigger). |
| **Clima de hoje** | Consulta a [Open-Meteo](https://open-meteo.com) (gratuita, sem chave): temperatura máxima e chance de chuva. |
| **Lugares no OpenStreetMap** | Busca na [Overpass API](https://overpass-api.de) cafés, cinemas, centros culturais, museus, galerias e parques da cidade. |
| **Filtrar e sortear** | Se a chance de chuva for ≥ 60%, tira os parques. Sorteia até 3 lugares por categoria (~15 candidatos) e monta o prompt. |
| **Gemini escolhe** | O Google Gemini escolhe 3 lugares da lista e escreve um motivo curto para cada um. |
| **Montar mensagem** | Confere se a IA só usou lugares da lista. Se ela falhar, entra um **plano B por regras**. Monta a mensagem em HTML. |
| **Send a text message** | Envia o roteiro no Telegram, com horário e link do Google Maps de cada parada. |

## Estrutura do repositório

```
role-do-dia/
├── README.md
├── workflows/
│   └── role-do-dia.json        # workflow para importar no n8n
├── code/
│   ├── filtrar-e-sortear.js    # código do nó "Filtrar e sortear"
│   └── montar-mensagem.js      # código do nó "Montar mensagem"
└── docs/                       # prints do canvas e da mensagem no Telegram
```

Os arquivos em `code/` são cópias para facilitar a leitura. O n8n executa o código que está dentro do JSON, então ao mudar um, atualize o outro.

## Como usar

1. No n8n, vá em **Workflows → Import from File** e escolha [`workflows/role-do-dia.json`](workflows/role-do-dia.json).
2. Crie as credenciais:
   - **Gemini**: credencial *Header Auth* com nome `x-goog-api-key` e sua chave do [Google AI Studio](https://aistudio.google.com/apikey). Selecione-a no nó **Gemini escolhe**.
   - **Telegram**: credencial *Telegram API* com o token do seu bot (crie um com o [@BotFather](https://t.me/BotFather)). Selecione-a no nó **Send a text message**.
3. No nó **Send a text message**, troque `SEU_CHAT_ID_DO_TELEGRAM` pelo seu chat ID.
4. Ative o workflow.

### Usar em outra cidade

- **Clima de hoje**: mude `latitude` e `longitude`.
- **Lugares no OpenStreetMap**: mude a área de busca `(sul,oeste,norte,leste)` na consulta.
- **Filtrar e sortear**: troque "Porto Alegre" no texto do prompt.

## Tecnologias

n8n · JavaScript (nós Code) · Open-Meteo · OpenStreetMap/Overpass · Google Gemini · Telegram Bot API
