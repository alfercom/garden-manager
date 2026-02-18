# Documento di Progetto: Garden Manager

## 1. Introduzione
Il progetto consiste nello sviluppo di un'applicazione web per la gestione dei clienti e degli interventi di una società di giardinaggio. L'obiettivo è centralizzare le informazioni sui clienti, tracciare lo storico dei lavori eseguiti e fornire strumenti visivi (mappe) per la gestione delle aree verdi.

## 2. Obiettivi del Progetto
- Gestione anagrafica clienti completa.
- Registro cronologico degli interventi di manutenzione.
- Visualizzazione geografica dei giardini tramite mappe interattive.
- Interfaccia moderna, veloce e responsive.

## 3. Funzionalità dell'Applicazione

### 3.1 Gestione Clienti
- **Inserimento Nuovo Cliente**: Form per il salvataggio di nome, cognome, contatti (email, telefono), indirizzo del giardino e note.
- **Lista Clienti**: Visualizzazione tabellare o a card con filtri di ricerca.
- **Dettagli Cliente**: Pagina dedicata con tutte le info anagrafiche e link rapido agli interventi.
- **Modifica/Eliminazione**: Possibilità di aggiornare i dati o rimuovere un cliente dal sistema.

### 3.2 Gestione Interventi
- **Nuovo Intervento**: Registrazione di un lavoro (data, tipo di lavoro, costo, materiali usati, note).
- **Lista Interventi**: Elenco globale o filtrato per cliente.
- **Storico Interventi**: Visualizzazione cronologica di tutti i lavori effettuati per uno specifico cliente.
- **Dettagli Intervento**: Vista approfondita del singolo intervento.
- **Modifica/Eliminazione**: Gestione del ciclo di vita dei record degli interventi.

### 3.3 Mappe e Geolocalizzazione
- **Mappa del Giardino**: Integrazione di una mappa (es. Google Maps o Leaflet) che mostra l'ubicazione esatta del giardino associato all'intervento o al cliente.
- **Visualizzazione Satellite**: Utile per vedere la conformazione del terreno prima del sopralluogo.

## 4. Architettura Tecnica

### 4.1 Stack Tecnologico
- **Frontend & Backend**: [Next.js](https://nextjs.org/) (App Router) per una gestione fluida delle rotte e Server Components.
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) per un design moderno, altamente personalizzabile e responsive.
- **Database**: [Neon DB](https://neon.tech/) (PostgreSQL Serverless) per la persistenza dei dati con scalabilità automatica.
- **ORM**: Prisma o Drizzle (consigliato Drizzle per la leggerezza) per l'interazione con il database.

### 4.2 Database Schema (Neon DB)

#### Tabella `Clienti`
| Campo | Tipo | Descrizione |
|-------|------|-------------|
| id | UUID/Int | Chiave primaria |
| nome | String | Nome del cliente |
| cognome | String | Cognome del cliente |
| email | String | Indirizzo email (opzionale) |
| telefono | String | Numero di telefono |
| indirizzo | String | Indirizzo del giardino |
| lat | Float | Latitudine per la mappa |
| lng | Float | Longitudine per la mappa |
| createdAt | DateTime | Data di creazione |

#### Tabella `Interventi`
| Campo | Tipo | Descrizione |
|-------|------|-------------|
| id | UUID/Int | Chiave primaria |
| clienteId | UUID/Int | Chiave esterna (relazione con Clienti) |
| data | DateTime | Data dell'intervento |
| descrizione | Text | Descrizione del lavoro svolto |
| tipo | Enum | Es: Manutenzione, Potatura, Irrigazione |
| costo | Decimal | Costo del servizio |
| note | Text | Note aggiuntive |
| createdAt | DateTime | Data di inserimento |

## 5. UI/UX e Design System
- **Tema**: Design "Nature-centric" con palette di verdi, grigi e bianchi.
- **Micro-interazioni**: Feedback visivi al salvataggio dei dati e transizioni fluide tra le pagine.
- **Responsiveness**: Supporto completo per tablet e smartphone, permettendo ai giardinieri di aggiornare gli interventi direttamente sul campo.

## 6. Sicurezza e Accesso
- Utilizzo di NextAuth.js o Clerk per la gestione degli accessi (se richiesto in futuro).
- Protezione delle API route e validazione dei dati lato server.
