# Mateusz Affek — Landing Page (Wdrożenia AI i automatyzacja)

Nowoczesna, szybka i nastawiona na konwersję strona marki osobistej **Mateusz Affek** z formularzem **„Zapisz się na rewolucję”**, własnym backendem w **Node.js 22 + Express**, wbudowaną bazą **SQLite** (zero zewnętrznych usług i zero dodatkowych kosztów) oraz gotowym przekazywaniem zgłoszeń na `mateusz.affek@gmail.com`.

---

## Co znajduje się w projekcie

- `public/index.html` — kompletny lejek sprzedażowy po polsku, meta tagi SEO, Open Graph i JSON-LD.
- `public/styles.css` — responsywny system wizualny mobile-first bez ciężkich frameworków.
- `public/app.js` — płynne animacje, nawigacja mobilna, walidacja formularza po polsku i ekran potwierdzenia bez przeładowania strony.
- `server.js` — serwer Express z zabezpieczeniami (`helmet`), rate limiterem antyspamowym, endpointem `POST /api/consultations` oraz `GET /api/health`.
- `src/db.js` — trwały zapis zgłoszeń w lokalnej bazie SQLite (`data/consultations.db`, wbudowany moduł `node:sqlite` w Node.js 22+).
- `src/notify.js` — wysyłka powiadomień o nowych zgłoszeniach przez **SMTP**, **Resend** i/lub **Webhook**.
- `src/export-leads.js` — szybki eksport zapisanych zgłoszeń do pliku CSV (`npm run export-leads`).
- `Dockerfile` i `docker-compose.yml` — opcjonalne uruchomienie w kontenerze Docker.
- `deploy/` — gotowe szablony dla **Caddy** (automatyczny darmowy SSL), **Nginx** oraz **systemd**.

---

## Szybkie uruchomienie lokalne

Wymagany **Node.js 22.5+** (zawiera wbudowany `node:sqlite` — nie wymaga kompilatorów C++).

```bash
cp .env.example .env
npm install
npm start
```

Strona uruchomi się domyślnie na `http://127.0.0.1:3000`.

---

## Jak dodać własne zdjęcie portretowe Mateusza

1. Wrzuć swoje zdjęcie portretowe do katalogu `public/assets/`, np. jako `public/assets/mateusz-affek.jpg` (najlepiej w proporcjach 4:5, szerokość ok. 800–1000 px).
2. W pliku `public/index.html` w sekcji `id="o-mnie"` (wewnątrz `<div class="portrait-frame">`) wstaw znacznik:
   ```html
   <img src="/assets/mateusz-affek.jpg" alt="Mateusz Affek — konsultant wdrożeń AI i automatyzacji">
   ```
   Styl CSS automatycznie dopasuje zdjęcie do ramki portretowej.

---

## Wdrożenie na własnym VPS OVH (0 zł dodatkowych kosztów)

### Wariant A (najprostszy): Node.js 22 + systemd + Caddy (darmowy HTTPS)

#### 1. Instalacja Node.js 22 na Ubuntu / Debian (VPS OVH)

```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs
node -v   # powinno pokazać v22.x
```

#### 2. Wgranie projektu na VPS

Skopiuj folder `mateusz-affek-strona` na serwer (np. przez `scp`, `rsync` lub `git clone`) do `/var/www/mateusz-affek-strona`:

```bash
cd /var/www/mateusz-affek-strona
cp .env.example .env
nano .env   # uzupełnij SITE_URL oraz wybrany kanał powiadomień (SMTP / Resend / Webhook)
npm ci --omit=dev
```

#### 3. Uruchomienie jako usługa w tle (systemd)

Skopiuj szablon usługi i dopasuj nazwę użytkownika (`User=` w pliku, np. `ubuntu` lub `debian`):

```bash
sudo cp deploy/mateusz-affek.service /etc/systemd/system/mateusz-affek.service
sudo nano /etc/systemd/system/mateusz-affek.service
sudo systemctl daemon-reload
sudo systemctl enable --now mateusz-affek
sudo systemctl status mateusz-affek
```

*(Alternatywnie zamiast `systemd` możesz użyć PM2: `pm2 start server.js --name mateusz-affek && pm2 save && pm2 startup`.)*

#### 4. Podpięcie domeny i darmowego certyfikatu SSL (Caddy — 3 linijki konfiguracji)

Upewnij się w panelu DNS (np. OVH), że rekord `A` Twojej domeny wskazuje na adres IP Twojego VPS. Następnie zainstaluj **Caddy**, który sam odnawia darmowe certyfikaty Let's Encrypt:

```bash
sudo apt-get install -y debian-keyring debian-archive-keyring apt-transport-https curl
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | sudo gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | sudo tee /etc/apt/sources.list.d/caddy-stable.list
sudo apt-get update && sudo apt-get install -y caddy
```

Edytuj `/etc/caddy/Caddyfile` (wzór w `deploy/Caddyfile.example`):

```caddyfile
twoja-domena.pl, www.twoja-domena.pl {
    encode zstd gzip
    reverse_proxy 127.0.0.1:3000
}
```

Przeładuj Caddy:

```bash
sudo systemctl reload caddy
```

*(Jeśli na VPS masz już **Nginx**, użyj gotowego szablonu `deploy/nginx.conf.example` oraz `sudo certbot --nginx -d twoja-domena.pl`.)*

---

### Wariant B: Docker Compose na VPS OVH

Jeśli korzystasz już z Dockera na swoim VPS:

```bash
cp .env.example .env
nano .env
docker compose up -d --build
```

Kontener nasłuchuje bezpiecznie na `127.0.0.1:3000` (gotowy pod Caddy lub Nginx), a baza SQLite zapisuje się trwale w lokalnym katalogu `./data/consultations.db`.

---

## Przekazywanie zgłoszeń na `mateusz.affek@gmail.com`

Wszystkie zgłoszenia są **zawsze zapisywane najpierw w bazie SQLite** (`data/consultations.db`). Dodatkowo możesz włączyć jeden lub kilka darmowych kanałów powiadomień w pliku `.env`:

### Opcja 1 (Zalecana — 0 zł, 60 sekund): Gmail SMTP z Hasłem Aplikacji

W pliku `.env.example` parametry dla `mateusz.affek@gmail.com` są już wstępnie wpisane — wystarczy wkleić samo hasło aplikacji:

1. Na koncie `mateusz.affek@gmail.com` włącz weryfikację dwuetapową (2FA), jeśli nie jest jeszcze włączona.
2. Wejdź na `https://myaccount.google.com/apppasswords` i utwórz 16-znakowe **Hasło aplikacji** (np. o nazwie `Strona VPS`).
3. W pliku `.env` uzupełnij tylko pole `SMTP_PASS`:
   ```env
   NOTIFY_TO_EMAIL=mateusz.affek@gmail.com
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=465
   SMTP_SECURE=true
   SMTP_USER=mateusz.affek@gmail.com
   SMTP_PASS=xxxx xxxx xxxx xxxx
   SMTP_FROM="Formularz — Mateusz Affek <mateusz.affek@gmail.com>"
   ```
4. Sprawdź jednym poleceniem na VPS, czy mail dochodzi na Twoją skrzynkę:
   ```bash
   npm run test-email
   ```

*(Dlaczego to lepsze niż Google Cloud OAuth2 w trybie testowym? Hasło aplikacji nie wygasa po 7 dniach i nie wymaga publikowania aplikacji OAuth w Google Cloud.)*

### Opcja 1B: Google Cloud — Gmail OAuth2

Jeśli wolisz podpiąć własne poświadczenia OAuth2 z Google Cloud Console (włączone Gmail API), uzupełnij w `.env`:

```env
NOTIFY_TO_EMAIL=mateusz.affek@gmail.com
GMAIL_USER=mateusz.affek@gmail.com
GMAIL_CLIENT_ID=twoj-client-id.apps.googleusercontent.com
GMAIL_CLIENT_SECRET=twoj-client-secret
GMAIL_REFRESH_TOKEN=twoj-refresh-token
```

A następnie przetestuj komendą `npm run test-email`.

**Dla poczty we własnej domenie w OVH:**
```env
NOTIFY_TO_EMAIL=mateusz.affek@gmail.com
SMTP_HOST=ssl0.ovh.net
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=kontakt@twoja-domena.pl
SMTP_PASS=twoje-haslo-do-skrzynki-ovh
SMTP_FROM="Formularz — Mateusz Affek <kontakt@twoja-domena.pl>"
```

### Opcja 2: Resend API (darmowy plan do 3000 maili miesięcznie)

1. Załóż darmowe konto na `https://resend.com` i wygeneruj klucz API (`re_...`).
2. Zweryfikuj domenę (albo do testów zostaw domyślny nadawca `onboarding@resend.dev`).
3. Wpisz w `.env`:
   ```env
   NOTIFY_TO_EMAIL=mateusz.affek@gmail.com
   RESEND_API_KEY=re_twoj_klucz_api
   RESEND_FROM="Mateusz Affek <kontakt@twoja-domena.pl>"
   ```

### Opcja 3: Webhook (np. własny n8n na VPS, Make, Slack, Discord)

Wpisz adres webhooka w `.env`:

```env
WEBHOOK_URL=https://twoj-n8n.twoja-domena.pl/webhook/konsultacje
WEBHOOK_SECRET=opcjonalny-dlugi-sekret
```

Przy każdym nowym zgłoszeniu serwer wyśle żądanie `POST` z JSON-em (`event: "consultation.created"` + obiekt `submission`) oraz nagłówkiem `X-Webhook-Secret`.

---

## Zarządzanie zapisanymi zgłoszeniami

- **Eksport do CSV (otwierany bezpośrednio w Excelu z polskimi znakami):**
  ```bash
  npm run export-leads
  ```
  Plik zapisze się jako `data/zgloszenia-eksport.csv`.

- **Podgląd przez API (opcjonalny):**
  Domyślnie `GET /api/consultations` jest wyłączony (`404`). Jeśli ustawisz w `.env` długi losowy token `ADMIN_EXPORT_TOKEN`, możesz pobierać zgłoszenia przez:
  ```bash
  curl -H "Authorization: Bearer TWOJ_TOKEN" https://twoja-domena.pl/api/consultations
  ```

- **Kopia zapasowa bazy:**
  Wystarczy okresowo kopiować plik `data/consultations.db`.
