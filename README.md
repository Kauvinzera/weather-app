# 🌤️ Weather App (TypeScript + Open-Meteo)

---

# 📌 Visão Geral do Projeto

Weather App é um aplicativo de clima desenvolvido em **TypeScript** que oferece duas interfaces:

- **🖥️ CLI (Linha de Comando)**: Aplicação interativa no terminal
- **🌐 Web (Frontend)**: Interface visual em HTML/CSS/JavaScript

O app funciona em duas etapas:

1. Converte o nome da cidade em **latitude e longitude** (Geocoding)
2. Usa essas coordenadas para buscar o **clima atual** via Open-Meteo API

---

# ⚙️ Funcionalidades

* 🔎 Busca de cidade por nome
* 🌍 Conversão para coordenadas (latitude/longitude)
* 🌡️ Exibição da temperatura atual
* 💨 Velocidade do vento
* ☁️ Descrição do clima (traduzida)
* 🧠 Tratamento de erros robusto
* 🖥️ Interface CLI (terminal)
* 🌐 Interface Web (HTML/CSS/JavaScript)
* 💾 Cache de requisições (1 hora de TTL)

---

# 🛠️ Instalação

### 1. Clone ou baixe o projeto

```bash
git clone <url-do-repositorio>
cd weather-app
```

### 2. Instale as dependências

```bash
npm install
```

---

# ▶️ Como Executar

## 🖥️ Rodar a Interface CLI (Terminal)

```bash
npm run dev
```

O app pedirá o nome de uma cidade e exibirá o clima atual no terminal.

---

## 🌐 Rodar o Frontend Web

```bash
npx live-server public
```

Isso abrirá automaticamente no navegador (geralmente `http://localhost:8080`) com reload automático ao salvar arquivos.

---

# 📊 Exemplo de Resposta

### CLI (Terminal)

```json
{
  "city": "São Paulo, Brazil",
  "temperature": 25.3,
  "windspeed": 12,
  "description": "Parcialmente nublado"
}
```

### Web (Frontend)

Interface visual com cards mostrando temperatura, velocidade do vento e descrição do clima de múltiplas cidades.

---

# ❗ Tratamento de Erros

O app valida e trata diversos cenários de erro:

* ❌ Entrada vazia
* ❌ Cidade inexistente
* ⚠️ Falha na API
* ⚠️ Dados incompletos
* ⚠️ Requisições sem internet

Exemplo de erro:

```json
{
  "error": true,
  "message": "Cidade não encontrada."
}
```

---

# 🌐 APIs Utilizadas

Este projeto utiliza a **Open-Meteo** (API gratuita, sem autenticação):

### Geocoding API
Converte nome da cidade → latitude e longitude

```
https://geocoding-api.open-meteo.com/v1/search
```

### Forecast API
Obtém dados meteorológicos atuais

```
https://api.open-meteo.com/v1/forecast
```

[Documentação Open-Meteo](https://open-meteo.com/)

---

# 🧠 Arquitetura & Fluxo

## CLI (`src/index.ts`)

1. **Entrada**: Captura nome da cidade via `readline`
2. **Validação**: Verifica se entrada não está vazia
3. **Geocoding**: Busca latitude e longitude da cidade
4. **Cache**: Verifica se resultado já foi consultado (TTL: 1 hora)
5. **Clima**: Consulta dados meteorológicos atuais
6. **Tradução**: Converte `weathercode` em descrição amigável
7. **Saída**: Exibe dados formatados no terminal

## Frontend (`public/`)

- **HTML** (`public/index.html`): Estrutura e layout
- **CSS** (`public/assets/css/style.css`): Estilo visual
- **JavaScript** (`public/assets/javascript/app.js`): Lógica e requisições para APIs

# 🚀 Melhorias Futuras

* 📍 Permitir escolha de país (evitar cidades duplicadas)
* 🕓 Histórico de buscas no frontend
* ⚡ Melhorar cache com IndexedDB (Web)
* 🌡️ Previsão para 5+ dias (já tem botão no frontend)
* 🎨 Design responsivo melhorado
* 🧪 Testes automatizados (Jest)
* 📱 PWA (Progressive Web App)
* 🌍 Suporte a múltiplos idiomas
* 📍 Geolocalização automática

---

# � Estrutura do Projeto

```
weather-app/
├── public/                    # Frontend Web
│   ├── index.html            # Página HTML
│   └── assets/
│       ├── css/
│       │   └── style.css     # Estilos
│       └── javascript/
│           └── app.js        # Lógica do Frontend
├── src/
│   └── index.ts              # CLI em TypeScript
├── package.json              # Dependências & scripts
├── tsconfig.json             # Configuração TypeScript
└── README.md                 # Esta documentação
```

---

# 📚 Conceitos Aprendidos

* ✔ Consumo de APIs REST com `fetch`
* ✔ Tratamento de erros e validação
* ✔ Tipagem forte com TypeScript
* ✔ Cache e performance
* ✔ Interface CLI com `readline`
* ✔ HTML semântico e CSS moderno
* ✔ Requisições assíncronas (async/await)
* ✔ Estrutura de dados e tipos

---

# 📄 Tecnologias Utilizadas

| Stack | Tecnologia |
|-------|-----------|
| **Linguagem** | TypeScript |
| **Runtime CLI** | Node.js |
| **HTTP** | Fetch API / node-fetch |
| **Frontend** | HTML5, CSS3, JavaScript Vanilla |
| **Servidor Web** | Live Server |
| **APIs** | Open-Meteo (Geocoding + Forecast) |

---

# 🤝 Contribuindo

Sinta-se livre para fazer fork, reportar issues e enviar pull requests!

---

# 📜 Licença

ISC

---

**Desenvolvido com ❤️ e TypeScript**
