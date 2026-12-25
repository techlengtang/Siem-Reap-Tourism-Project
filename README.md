# Siem Reap Tourism Information Retrieval System

An Information Retrieval (IR) system designed to help users discover tourism information about destinations in Siem Reap, Cambodia. The system collects tourism-related documents, processes and indexes their content, and retrieves relevant information using Boolean Retrieval, TF-IDF with Cosine Similarity, and Okapi BM25.

It also includes **Ask Angkor**, a question-answering feature that provides answers supported by retrieved tourism documents and their source references.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [System Architecture](#2-system-architecture)
3. [Project Structure](#3-project-structure)
4. [Technologies Used](#4-technologies-used)
5. [Information Retrieval Methods](#5-information-retrieval-methods)
6. [Data Collection and Processing Pipeline](#6-data-collection-and-processing-pipeline)
7. [Installation and Setup](#7-installation-and-setup)
8. [Running the Complete Website](#8-running-the-complete-website)
9. [Backend API Documentation](#9-backend-api-documentation)
10. [Search Configuration](#10-search-configuration)
11. [Evaluation](#11-evaluation)
12. [Ask Angkor - Question Answering](#12-ask-angkor---question-answering)
13. [Dataset and Results](#13-dataset-and-results)
14. [Limitations](#14-limitations)

---

## 1. Project Overview

### Problem Statement

Tourism information about Siem Reap is distributed across different websites and institutional sources. Finding reliable information about destinations, history, attractions, and visitor information can therefore be time-consuming.

### Project Objectives

- Collect tourism-related information from relevant and institutional sources.
- Clean and preprocess collected documents.
- Build an inverted index to support efficient information retrieval.
- Implement and compare Boolean Retrieval, TF-IDF, and BM25.
- Retrieve relevant documents and supporting passages based on user queries.
- Provide source references to support retrieved information.
- Develop a web-based tourism information retrieval interface.
- Implement Ask Angkor for tourism-related question answering.

### Main Features

- Search tourism information across the collected document corpus.
- Search using Boolean Retrieval, TF-IDF, and BM25.
- Compare search results from different retrieval methods.
- Browse destinations and their related documents.
- View document details and supporting passages.
- Ask tourism-related questions through Ask Angkor.
- Access source links for retrieved information.

---

## 2. System Architecture

The project consists of two main applications:

**Frontend**
- Built with Vue 3, TypeScript, and Vite.
- Provides the Siem Reap Tourism website and user interface.
- Sends search and question-answering requests to the backend.

**Backend**
- Built with Python and FastAPI.
- Handles document retrieval, ranking, and question answering.
- Loads the cleaned document corpus and builds the retrieval index.

### System Workflow

1. The user opens the Siem Reap Tourism website.
2. The user searches for a destination or tourism-related topic.
3. The frontend sends the query to the FastAPI backend.
4. The backend processes the query and retrieves relevant documents.
5. The selected retrieval algorithm ranks the results.
6. The backend returns the results and supporting passages.
7. The frontend displays the retrieved information and source links.

---

## 3. Project Structure

```text
Siem-Reap-Tourism-Project/
│
├── api.py
├── crawler.py
├── discover.py
├── check_corpus.py
├── clean_corpus.py
├── evaluate.py
├── evaluate_qa.py
├── requirements.txt
│
├── destination_sources.xlsx
├── extra_urls.csv
├── candidate_urls_clean.csv
├── queries.json
├── qa_questions.json
├── qa_heldout.json
├── qa_unanswerable.json
│
├── ir/
│   ├── preprocess.py
│   ├── index.py
│   ├── boolean_search.py
│   ├── ranking.py
│   └── engine.py
│
├── data/
├── data_final/
├── data_clean/
│   ├── documents.jsonl
│   └── passages.jsonl
│
└── siem-reap-tourism-ir/
    ├── frontend/
    │   ├── src/
    │   ├── tests/
    │   ├── package.json
    │   ├── package-lock.json
    │   └── vite.config.ts
    │
    ├── docs/
    ├── README.md
    ├── AGENTS.md
    └── ...
```

**Note:** The actual frontend source code is located inside `siem-reap-tourism-ir/frontend/`.

The `data_clean/` directory contains the cleaned corpus used by the website. The backend uses the documents and passages from this directory when `IR_DATA_DIR` is configured accordingly.

---

## 4. Technologies Used

| Component | Technologies |
|---|---|
| Programming Language | Python |
| Backend Framework | FastAPI |
| Frontend Framework | Vue 3 |
| Frontend Language | TypeScript |
| Frontend Development Server | Vite |
| HTTP Communication | Axios / HTTP API |
| Information Retrieval | Boolean Retrieval, TF-IDF, BM25 |
| Text Processing | Tokenization, normalization, stopword removal, stemming |
| Indexing | Inverted Index |
| Question Answering | Extractive QA, optional local LLM |
| Local LLM Runtime | Ollama (optional) |
| Evaluation | Precision, Recall, F1, MAP, NDCG |

---

## 5. Information Retrieval Methods

The system implements three retrieval methods.

### 5.1 Boolean Retrieval

Boolean Retrieval uses logical operators to match documents against a user's query.

Supported operators:

- `AND`
- `OR`
- `NOT`
- Parentheses `( )`

Example:

```text
Angkor Wat AND history
```

This retrieves documents containing both terms.

Adjacent terms are interpreted as AND.

### 5.2 TF-IDF with Cosine Similarity

TF-IDF stands for Term Frequency-Inverse Document Frequency.

It assigns weights to terms based on:
- How frequently a term appears in a document.
- How rare or informative the term is across the corpus.

Cosine Similarity measures the similarity between the query vector and document vectors.

Documents with higher similarity scores are ranked higher.

### 5.3 Okapi BM25

BM25 is a probabilistic information retrieval ranking function.

It considers:
- Term Frequency (TF)
- Inverse Document Frequency (IDF)
- Document Length Normalization

It helps rank documents based on how relevant their content is to a user's query.

The system uses BM25 as one of its main ranking methods for retrieving relevant tourism documents.

---

## 6. Data Collection and Processing Pipeline

The project follows the following pipeline:

| Step | Process | Main Files | Output |
|---|---|---|---|
| 1 | Collect tourism information | `crawler.py`, `discover.py` | Collected documents and crawl reports |
| 2 | Clean and validate data | `clean_corpus.py`, `check_corpus.py` | Cleaned and validated corpus |
| 3 | Text preprocessing | `ir/preprocess.py` | Processed text |
| 4 | Build inverted index | `ir/index.py` | In-memory index |
| 5 | Information retrieval | `ir/boolean_search.py`, `ir/ranking.py`, `ir/engine.py` | Retrieved and ranked documents |
| 6 | Evaluate retrieval performance | `evaluate.py` | Evaluation reports |
| 7 | Serve search results | `api.py` | JSON API responses |
| 8 | Display results | Vue frontend | Tourism website |

### Data Cleaning

The cleaning process can be executed using:

```bash
python clean_corpus.py --src data_final --dst data_clean
```

The cleaning process removes identified noise such as photo credits, bibliography lines, French text, and GPS fragments.

### Data Quality Check

```bash
python check_corpus.py
```

This command prints a report about the corpus.

**Important:** Crawling and cleaning are data preparation steps. They do not need to be repeated every time the website is opened if the prepared `data_clean` corpus is already available.

---

## 7. Installation and Setup

### 7.1 Prerequisites

Install the following software before running the project:

- Python 3.13
- Node.js and npm
- Git

Check your installed versions:

```bash
python --version
node --version
npm --version
git --version
```

### 7.2 Clone the GitHub Repository

Open PowerShell or a terminal:

```bash
git clone https://github.com/techlengtang/Siem-Reap-Tourism-Project.git
```

Navigate into the project directory:

```bash
cd Siem-Reap-Tourism-Project
```

### 7.3 Install Backend Dependencies

Install the required Python packages:

```bash
pip install -r requirements.txt
```

If you have multiple Python versions installed, use Python 3.13 explicitly:

```powershell
py -3.13 -m pip install -r requirements.txt
```

### 7.4 Install Frontend Dependencies

Navigate to the frontend directory:

```bash
cd siem-reap-tourism-ir/frontend
```

Install the required Node.js packages:

```bash
npm install
```

Return to the project root when needed:

```bash
cd ../..
```

---

## 8. Running the Complete Website

**You must run both the backend and frontend.**

The backend handles information retrieval, while the frontend displays the actual Siem Reap Tourism website.

### Step 1: Start the Backend

Open the first terminal (Terminal 1).

Navigate to the project root:

```powershell
cd Siem-Reap-Tourism-Project
```

Configure the cleaned corpus:

```powershell
$env:IR_DATA_DIR="data_clean"
$env:IR_LLM_MODEL="qwen2.5:1.5b"
$env:IR_LLM_URL="http://localhost:11434"
```

Start the FastAPI backend:

```powershell
python -m uvicorn api:app --reload --port 8000
```

The backend should now be running.

Backend URL:

```text
http://localhost:8000
```

API documentation:

```text
http://localhost:8000/docs
```

Keep Terminal 1 open.

### Step 2: Start the Frontend

Open a second terminal (Terminal 2).

Navigate to the frontend directory:

```powershell
cd Siem-Reap-Tourism-Project/siem-reap-tourism-ir/frontend
```

Install dependencies if you have not already done so:

```powershell
npm install
```

Start the Vue development server:

```powershell
npm run dev
```

The terminal will display the local development URL.

Open the website in your browser:

**http://localhost:5173/**

You should now see the Siem Reap Tourism website.

Keep Terminal 2 open while using the website.

### Step 3: Verify the System

| Component | URL | Purpose |
|---|---|---|
| Siem Reap Tourism Website | http://localhost:5173/ | Main website |
| FastAPI Backend | http://localhost:8000/ | Backend service |
| API Documentation | http://localhost:8000/docs | Test API endpoints |
| Health Check | http://localhost:8000/health | Check corpus statistics |

### Important Notes

- Both applications must be running for the complete website functionality.
- The frontend uses the backend API to retrieve search results and question-answering responses.
- The cleaned corpus must be available in `data_clean/`.
- The optional LLM functionality requires Ollama and a downloaded local model.
- Crawling is not required every time you run the website.

---

## 9. Backend API Documentation

The backend is developed using FastAPI and provides endpoints for the Vue frontend.

| Endpoint | Method | Purpose |
|---|---|---|
| `/health` | GET | Returns corpus statistics |
| `/search` | GET | Searches and ranks tourism documents |
| `/compare` | GET | Compares results from all three retrieval methods |
| `/documents/{doc_id}` | GET | Retrieves a document and its passages |
| `/destinations` | GET | Retrieves destinations with document counts |
| `/destinations/{destination_id}/documents` | GET | Retrieves documents associated with a destination |
| `/ask` | GET | Answers tourism-related questions |

### Search Example

```text
http://localhost:8000/search?q=Angkor%20Wat&method=bm25&k=10
```

Available retrieval methods:

- `bm25`
- `tfidf`
- `boolean`

Search with a specific destination:

```text
http://localhost:8000/search?q=Angkor%20Wat&method=bm25&k=10&destination_id=DEST001
```

Search grouped by destination:

```text
http://localhost:8000/search?q=temples&group=destination&k=10
```

### Compare Retrieval Methods

```text
http://localhost:8000/compare?q=Angkor%20Wat&k=10
```

This endpoint runs the same query through Boolean Retrieval, TF-IDF, and BM25.

### Boolean Query Syntax

Supported operators:

```text
AND
OR
NOT
( )
```

Example:

```text
Angkor AND Wat
```

Invalid Boolean syntax or an unknown retrieval method returns an HTTP 400 response with an error message.

### Search Response

Each search result contains:

```text
rank
doc_id
score
destination_id
destination_name
title
publisher
source_url
trusted
passage_id
snippet
```

The response wrapper contains:

```text
query
method
total_matches
k
took_ms
results
```

**Destination information:** Coordinates, images, and descriptions are not served by the IR backend. These details come from the separate destination database used by the frontend.

---

## 10. Search Configuration

The backend supports the following environment variables:

| Environment Variable | Default | Description |
|---|---|---|
| `IR_DATA_DIR` | `data` | Directory containing `documents.jsonl` and `passages.jsonl` |
| `IR_TRUST_BOOST` | `1.2` | Score bonus for official or heritage sources in website search |
| `IR_NAME_BOOST` | `3` | Weight applied to title and destination name during indexing |
| `IR_BIGRAMS` | `0` | Enables indexing of word pairs when set to `1` |

### Website Configuration

For the cleaned corpus, configure:

```powershell
$env:IR_DATA_DIR="data_clean"
```

Start the backend:

```powershell
python -m uvicorn api:app --reload --port 8000
```

The website uses a trust boost of `1.2` by default. The evaluation script uses `1.0` to evaluate the retrieval methods without the website-specific trust bonus.

---

## 11. Evaluation

The project evaluates retrieval performance using:

- Precision
- Recall
- F1-score
- Mean Average Precision (MAP)
- Normalized Discounted Cumulative Gain (NDCG)

### 11.1 Generate a Judging Pool

Run:

```bash
python evaluate.py pool --depth 15
```

This generates a judging pool containing candidate documents for relevance assessment.

Fill in the `rel` column using the following relevance labels:

| Relevance | Meaning |
|---|---|
| 0 | Not relevant |
| 1 | Slightly relevant |
| 2 | Relevant |
| 3 | Highly relevant |

Save the completed judgments as:

```text
data_clean/qrels.csv
```

The file should contain these columns:

```text
qid,doc_id,rel
```

### 11.2 Run Evaluation

```bash
python evaluate.py run --data data_clean --qrels data_clean/qrels.csv --k 10
```

This evaluates Boolean Retrieval, TF-IDF, and BM25.

The evaluation produces summary and per-query results, including:

```text
data/eval_summary.csv
data/eval_per_query.csv
```

The exact output location depends on the evaluation configuration.

### 11.3 Fair Evaluation

The main evaluation command is:

```bash
python evaluate.py run --data data_clean --qrels data_clean/qrels.csv --k 10
```

Use `--condensed` when comparing a new setting against the judged pool. This excludes unjudged documents from the evaluation ranking rather than treating them as non-relevant.

### Cleaning and Document IDs

The cleaning process preserves document IDs in the recorded project pipeline. The existing relevance judgments can therefore remain associated with the same document IDs.

In the recorded experiment, BM25 NDCG@10 changed from 0.732 on `data_final` to 0.731 on `data_clean`.

---

## 12. Ask Angkor - Question Answering

Ask Angkor allows users to ask questions about Siem Reap tourism destinations.

The system provides two modes.

### 12.1 Extractive Mode

Extractive mode is the default question-answering method.

It does not require an external language model.

Workflow:

1. Identifies the destination mentioned in the question.
2. Retrieves relevant passages from the corpus.
3. Selects a sentence that matches the question type.
4. Returns the answer with a numbered citation and source link.
5. Refuses to answer when the available sources do not support the requested information.

Supported question types include:

- Who?
- When?
- How much?
- How long?
- Where?
- What is it known for?

Example:

```text
http://localhost:8000/ask?q=Who%20built%20Angkor%20Wat?&mode=extractive
```

### 12.2 LLM Mode (Optional)

The optional LLM mode uses a local language model to rewrite an answer using the retrieved passages.

It requires [Ollama](https://ollama.com).

Install Ollama and download the model:

```bash
ollama pull qwen2.5:1.5b
```

The model is approximately 1 GB.

Other possible models include:

```bash
ollama pull qwen2.5:0.5b
```

or

```bash
ollama pull llama3.2:1b
```

Configure the model in PowerShell:

```powershell
$env:IR_LLM_MODEL="qwen2.5:1.5b"
$env:IR_LLM_URL="http://localhost:11434"
```

Example API request:

```text
http://localhost:8000/ask?q=Who%20built%20Angkor%20Wat?&mode=llm
```

**Performance note:** LLM responses may take tens of seconds on a CPU-only computer with 8 GB of RAM. Close unnecessary applications before testing.

The LLM integration was tested using a mock server during development. Real model response quality and speed should be tested on the target machine before a live demonstration.

If Ollama is unavailable, the API falls back to the extractive answer and reports the actual mode in its response.

### 12.3 Question Answering Evaluation

Run the development questions:

```bash
python evaluate_qa.py --data data_clean --questions qa_questions.json
```

Run the held-out questions:

```bash
python evaluate_qa.py --data data_clean --questions qa_heldout.json
```

Run the unanswerable questions:

```bash
python evaluate_qa.py --data data_clean --questions qa_unanswerable.json
```

### Recorded QA Results

| Evaluation Set | Correct Results | Performance |
|---|---:|---:|
| Development | 19/20 | 95% |
| Held-out | 16/17 | 94.12% |
| Unanswerable | 9/12 correctly refused | 75% |

For the held-out set, 16 out of 17 answers were supported by their cited sources.

These are recorded extractive QA results from the cleaned corpus, not separate performance scores for the LLM mode.

---

## 13. Dataset and Results

The recorded cleaned corpus contains:

| Dataset Information | Count |
|---|---:|
| Tourism Documents | 591 |
| Passages | 3,239 |
| Vocabulary Size | 9,173 |
| Destinations with Documents | 99 |

The project initially targeted 100 Siem Reap destinations. The recorded cleaned corpus contains documents for 99 destinations.

### Information Retrieval Evaluation

The project compares three retrieval approaches:

1. Boolean Retrieval
2. TF-IDF with Cosine Similarity
3. Okapi BM25

The evaluation uses relevance judgments and standard IR metrics to assess retrieval quality.

Recorded BM25 result:

- NDCG@10 on `data_final`: 0.732
- NDCG@10 on `data_clean`: 0.731

The small difference indicates that the recorded cleaning process had little effect on this BM25 evaluation result.

---

## 14. Limitations

The current system has several limitations:

1. **Source Coverage:** Retrieval quality depends on the availability, quality, and coverage of collected tourism documents.

2. **Extractive Question Answering:** The default QA method focuses on fact-based questions and does not perform general summarization or complex reasoning across multiple documents.

3. **Source Reliability:** The system may repeat incorrect information if it appears in the original source.

4. **Out-of-Scope Questions:** Questions outside Siem Reap tourism may still retrieve results when related terms appear in the corpus.

5. **LLM Performance:** The optional local LLM may respond slowly on CPU-only computers. Its real-world performance must be tested on the target machine.

6. **Destination Metadata:** Coordinates, images, and descriptions are managed separately from the IR backend.

---

## Project Repository

GitHub: https://github.com/techlengtang/Siem-Reap-Tourism-Project

## Running the Project

To view the complete Siem Reap Tourism website, start both applications:

- **Backend:** `python -m uvicorn api:app --reload --port 8000`
- **Frontend:** `npm run dev`

Then open:

**http://localhost:5173/**

The backend and frontend must remain running while using the complete system.
