# Tesi Patologia

Applicazione web per la gestione e l'analisi dati di esercizi fisici eseguiti secondo un protocollo di allenamento su atleti in fase riabilitativa post-infortunio.

## Indicazioni di progetto

Il progetto consiste nello sviluppo di un'applicazione web per la gestione e l'analisi dati di esercizi fisici eseguiti secondo un protocollo di allenamento su atleti che hanno subito un infortunio e successiva fase riabilitativa.

L'applicazione deve consentire l'analisi di foto di movimenti di riatletizzazione, con l'obiettivo di misurare di volta in volta l'escursione articolare (ROM) e tenere traccia dei progressi. L'applicazione deve essere in grado di memorizzare i dati relativi ai pazienti, agli esercizi eseguiti e ai risultati ottenuti, fornendo un'interfaccia intuitiva per l'inserimento e la visualizzazione delle informazioni.

In particolare l'applicazione dovrà permettere di caricare foto con dei marker di riferimento posti sul paziente in modo da calcolare gli angoli di movimento. L'applicazione dovrà essere in grado di disegnare dei vettori tra i marker per calcolare gli angoli di movimento e fornire un feedback visivo all'utente. Inoltre, l'applicazione dovrà consentire di memorizzare i dati relativi ai pazienti, agli esercizi eseguiti e ai risultati ottenuti, in modo da poter tenere traccia del progresso del paziente nel tempo.

## Scenario di utilizzo

- L'utente accede all'applicazione web tramite un browser ed esegue l'accesso con login/password.
- L'utente carica le foto delle fasi di movimento del paziente che esegue un esercizio fisico, con i marker di riferimento visibili.
- L'utente può tracciare dei vettori tra i marker per calcolare gli angoli di movimento e visualizzare il feedback visivo.
- L'utente può salvare i dati relativi al paziente, agli esercizi eseguiti e ai risultati ottenuti.
- L'utente può visualizzare i progressi del paziente nel tempo tramite grafici e report generati dall'applicazione.

## Architettura

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND                              │
│                   React + Vite + TypeScript                  │
│         (UI, Canvas per visualizzazione angoli)              │
└─────────────────────┬───────────────────────────────────────┘
                      │ REST API
                      ▼
┌─────────────────────────────────────────────────────────────┐
│                     BACKEND PRINCIPALE                       │
│                    Node.js + Express                         │
│        (Auth, CRUD pazienti/esercizi, orchestrazione)        │
└──────────┬──────────────────────────────────────────────────┘
           │
           ▼
┌─────────────────────┐              ┌────────────────────────┐
│      DATABASE       │              │   MICROSERVIZIO CV     │
│     PostgreSQL      │              │  Python + FastAPI +    │
│     (da aggiungere) │              │      OpenCV            │
└─────────────────────┘              └────────────────────────┘
```

## Struttura del progetto

```
tesi-patologia/
├── frontend/          # React + Vite + TypeScript
├── backend/           # Node.js + Express + TypeScript
├── cv-service/        # Python + FastAPI + OpenCV
└── README.md
```

## Prerequisiti

- Node.js >= 18.x
- Python >= 3.10
- npm o yarn

## Setup e avvio

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Il frontend sarà disponibile su `http://localhost:5173`

### Backend

```bash
cd backend
npm install
npm run dev
```

Il backend sarà disponibile su `http://localhost:3000`

### CV Service (Python)

```bash
cd cv-service
python -m venv venv
source venv/bin/activate  # Su Windows: venv\Scripts\activate
pip install -r requirements.txt
python main.py
```

Il CV service sarà disponibile su `http://localhost:8000`

## Scripts disponibili

### Frontend

| Script | Descrizione |
|--------|-------------|
| `npm run dev` | Avvia il server di sviluppo |
| `npm run build` | Build per produzione |
| `npm run lint` | Esegue ESLint |
| `npm run lint:fix` | Esegue ESLint con fix automatico |
| `npm run format` | Formatta il codice con Prettier |
| `npm run format:check` | Controlla la formattazione |

### Backend

| Script | Descrizione |
|--------|-------------|
| `npm run dev` | Avvia il server di sviluppo con hot reload |
| `npm run build` | Compila TypeScript |
| `npm run start` | Avvia il server compilato |
| `npm run lint` | Esegue ESLint |
| `npm run format` | Formatta il codice con Prettier |

## Tecnologie utilizzate

- **Frontend**: React 19, Vite, TypeScript, ESLint, Prettier
- **Backend**: Node.js, Express 5, TypeScript
- **CV Service**: Python, FastAPI, OpenCV, NumPy
- **Database**: PostgreSQL (da configurare)
