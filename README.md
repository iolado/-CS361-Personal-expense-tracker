# Personal Expense Tracker

# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.



# Personal Expense Tracker (P.E.T.)

## Project Overview

The Personal Expense Tracker is a web application developed
for CS 361 Software Engineering. It allows users to record
expenses, categorize purchases, monitor budgets, convert
currencies, view spending summaries, and schedule upcoming
financial events.

The application uses React for the frontend, a Python Flask
gateway, and four independent microservices.

## Features

- Add and delete expenses.
- Categorize expenses.
- View recorded expenses.
- Convert monetary amounts between currencies.
- Track spending against a budget.
- Generate expense summaries.
- Schedule upcoming bills and payments.

## Technologies Used

- React
- JavaScript
- HTML and CSS
- Python
- Flask
- ZeroMQ
- HTTP REST API
- JSON
- Git and GitHub

## Microservices

| Microservice | Pool | Protocol | Port |
|---|---|---|---|
| Currency Conversion | Small Pool | ZeroMQ | 5473 |
| Budget Tracker | Big Pool | ZeroMQ | 5474 |
| Expense Summary | Big Pool | ZeroMQ | 5475 |
| Calendar | Big Pool | HTTP | 8000 |

## Installation and Setup

### React Frontend

Navigate to the Personal Expense Tracker repository.

Install dependencies:

```bash
npm install
```

Start the frontend:

```bash
npm run dev
```

The frontend normally runs at:

http://localhost:5173

### Python Gateway

Navigate to the gateway directory:

```bash
cd gateway
```

Create and activate a virtual environment:

```bash
python3 -m venv .venv
source .venv/bin/activate
```

Install dependencies:

```bash
pip install flask pyzmq requests
```

Start the gateway:

```bash
python gateway.py
```

The gateway runs at:

http://127.0.0.1:8001

## Microservice A: Currency Conversion

### Purpose

Converts monetary amounts from one currency to another
using exchange rate information.

### Running the Microservice

Open the Currency Microservice repository in a separate
terminal.

Activate its virtual environment and install the required
dependencies:

```bash
source .venv/bin/activate
pip install pyzmq requests
```

Start the service using the startup command provided in
the Currency Microservice repository.

The service communicates through ZeroMQ on port 5473.

### Requesting Data

The frontend sends a POST request to:

http://127.0.0.1:8001/api/currency

Example JSON request:

```json
{
  "from_currency": "USD",
  "to_currency": "EUR",
  "original_amount": 250
}
```

### Receiving Data

The microservice returns JSON containing the original
amount, converted amount, exchange rate, and rate date.

Example response (illustrative exchange rate):

```json
{
  "from_currency": "USD",
  "to_currency": "EUR",
  "original_amount": 250,
  "converted_amount": 225,
  "exchange_rate": 0.9,
  "rate_date": "2026-12-04"
}
```

## Microservice B: Budget Tracker

### Purpose

Allows users to monitor spending against a specified
budget and determine their remaining balance.

### Running the Microservice

Open the Budget Tracker repository in a separate terminal.

Activate its virtual environment:

```bash
source .venv/bin/activate
```

Start the service:

```bash
python budget_service.py
```

The service communicates through ZeroMQ on port 5474.

### Requesting Data

The frontend sends a POST request to:

http://127.0.0.1:8001/api/budget

Example JSON request:

```json
{
  "action": "check_budget",
  "category": "Food",
  "expenses": [
    {
      "category": "Food",
      "amount": 45.50
    }
  ]
}
```

### Receiving Data

The microservice returns budget information, total
spending, remaining balance, and whether the user
has exceeded the budget.

Example response, assuming a previously configured
budget of $100:

```json
{
  "category": "Food",
  "limit": 100,
  "spent": 45.50,
  "remaining": 54.50,
  "over_budget": false
}
```

## Microservice C: Expense Summary

### Purpose

Provides users with an overview of their recorded
expenses, including total spending and spending
by category.

### Running the Microservice

Open the Expense Summary repository in a separate
terminal.

Activate its virtual environment:

```bash
source .venv/bin/activate
```

Start the service:

```bash
python summary_service.py
```

The service communicates through ZeroMQ on port 5475.

### Requesting Data

The frontend sends a POST request to:

http://127.0.0.1:8001/api/summary

Example JSON request:

```json
{
  "action": "summarize",
  "month": "2026-12",
  "expenses": [
    {
      "category": "Food",
      "amount": 45.50,
      "date": "2026-12-04"
    },
    {
      "category": "Transportation",
      "amount": 30,
      "date": "2026-12-04"
    }
  ]
}
```

### Receiving Data

The microservice processes the expense information
and returns a summary.

Example response:

```json
{
  "month": "2026-12",
  "count": 2,
  "total": 75.50,
  "by_category": {
    "Food": 45.50,
    "Transportation": 30
  }
}
```

## Microservice D: Calendar

### Purpose

Allows users to schedule upcoming bills, payments,
and other financial events.

### Running the Microservice

Open the Calendar Microservice repository in a
separate terminal.

Create and activate a virtual environment:

```bash
python3 -m venv .venv
source .venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the service:

```bash
python app.py
```

The Calendar Microservice runs at:

http://127.0.0.1:8000

The Personal Expense Tracker uses the calendar ID:

oladokuni

Calendar events are stored in:

data/events/oladokuni.json

### Requesting Data

The frontend communicates with the Calendar Microservice
through the Python gateway.

Gateway endpoint:

http://127.0.0.1:8001/api/calendar

Calendar Microservice endpoint:

http://127.0.0.1:8000/calendars/oladokuni/events

A GET request retrieves existing calendar events.

A POST request creates a new calendar event.

Example POST request:

```json
{
  "title": "Rent Payment",
  "start": "2026-12-10T10:00:00",
  "timeZone": "America/Los_Angeles",
  "durationMinutes": 30
}
```

### Receiving Data

After creating an event, the microservice returns
an HTTP 201 Created response containing the event
information and a generated unique identifier.

Example response (selected fields):

```json
{
  "uid": "781a622b-4722-4f6d-9f9e-334e39ff437c",
  "title": "Rent Payment",
  "start": "2026-12-10T10:00:00",
  "timeZone": "America/Los_Angeles",
  "durationMinutes": 30,
  "status": "confirmed",
  "deletedAt": null
}
```

GET requests return an array of saved events.

The Calendar Microservice also supports updating,
deleting, and restoring events through its own API.

## System Architecture

The React frontend communicates with the Python
gateway using HTTP requests.

The gateway communicates with Currency Conversion,
Budget Tracker, and Expense Summary using ZeroMQ.

The gateway communicates with the Calendar
Microservice using HTTP requests.

All four microservices return JSON data.

```mermaid
flowchart TD
    A[React Frontend] <-->|HTTP and JSON| B[Python Gateway]
    B <-->|ZeroMQ| C[Currency Conversion]
    B <-->|ZeroMQ| D[Budget Tracker]
    B <-->|ZeroMQ| E[Expense Summary]
    B <-->|HTTP and JSON| F[Calendar Microservice]
    F <--> G[Calendar JSON File]
```

## Project Plan

### Product Goal

Develop a user-friendly application that helps users
manage personal expenses, monitor financial habits,
and organize upcoming financial obligations.

### Sprint 1: Main Application

- Develop the React frontend.
- Implement expense recording.
- Implement expense categorization.
- Allow users to view and delete expenses.
- Establish the main application structure.

### Sprint 2: Microservice Development

- Develop and test independent microservices.
- Establish communication protocols.
- Create microservice documentation and UML diagrams.
- Participate in team code reviews and validation.
- Implement Currency Conversion functionality.

### Sprint 3: Microservice Integration

- Integrate Budget Tracker.
- Integrate Expense Summary.
- Integrate Calendar.
- Connect the frontend to the microservices through
  the Python gateway.
- Test communication between the main application
  and the microservices.
- Prepare the final project demonstration.

## Functional Requirements

- Users can record and categorize expenses.
- Users can view their expenses.
- Users can delete expenses.
- Users can convert monetary amounts.
- Users can monitor their budgets.
- Users can generate spending summaries.
- Users can schedule and retrieve financial events.

## Quality Attributes

### Usability

The application provides a straightforward interface
for managing expenses and accessing microservice
features.

### Reliability

The application handles communication errors and
unavailable microservices through error responses.

### Maintainability

Each microservice operates independently, allowing
individual services to be updated without modifying
the entire application.

## Testing

The application should be tested to verify:

- Expense creation and deletion.
- Currency conversion results.
- Budget calculations.
- Expense summary calculations.
- Calendar event creation and retrieval.
- JSON request and response handling.
- Microservice communication.
- Error handling when a microservice is unavailable.

To check the React source code for linting errors:

```bash
npx eslint src
```

## Running the Complete Application

Start each application in a separate terminal.

1. Currency Conversion Microservice
2. Budget Tracker Microservice
3. Expense Summary Microservice
4. Calendar Microservice
5. Python Gateway
6. React Frontend

Each microservice must be running before its
corresponding feature is tested.

## Current Integration Status

Currency Conversion, Budget Tracker, and Expense
Summary have been implemented.

Calendar integration has been added to the frontend
and gateway and requires final end-to-end validation.
