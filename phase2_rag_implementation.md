# Phase 2: Advanced RAG with ChromaDB & Gemini Embeddings

This guide outlines the detailed, step-by-step engineering plan to implement **Phase 2 (Advanced Retrieval-Augmented Generation)** in the EduAi platform. This transitions the app from sending raw, massive PDF texts to the LLM to a highly efficient, semantic search-based context retrieval system.

---

## 🛠️ 1. Applications & Infrastructure Involved

To implement a local, production-grade RAG pipeline, the following applications and services are required:

1.  **ChromaDB (Vector Database)**:
    *   **Option A (Recommended)**: Run Chroma as a local standalone service via **Docker**.
    *   **Option B (Local Dev)**: Run Chroma in-process using Node/SQLite bindings if Docker is not installed.
2.  **EduAi Express Backend (`/backend`)**:
    *   Ingests PDFs/docs, chunks the text, invokes the Gemini Embeddings API, and writes vectors to Chroma.
3.  **Google Gemini API**:
    *   Serves two roles:
        1.  **Embeddings Generator**: Converts text chunks into 768-dimensional vector arrays using the `text-embedding-004` model.
        2.  **Reader LLM**: Uses retrieved context chunks to generate exam questions.

---

## 🔑 2. Required Keys & Environment Variables

| Variable Name | Required For | Source | Example Value |
| :--- | :--- | :--- | :--- |
| `GEMINI_API_KEY` | Generating text embeddings (`text-embedding-004`) | Google AI Studio | `AIzaSyD...` |
| `CHROMADB_URL` | Connecting the Node backend to the Chroma database | Local Docker / Hosted | `http://localhost:8000` |

> [!NOTE]
> Because ChromaDB runs locally, **no paid cloud vector search keys** (like Pinecone or Milvus) are required. The only external API key required is the existing `GEMINI_API_KEY`.

---

## 🚀 3. Detailed Step-by-Step Implementation Plan

### Step 1: Spin up the Vector Database
Launch a local instance of ChromaDB using Docker. Run the following command in your terminal:
```bash
docker run -d -p 8000:8000 --name eduai-chromadb chromadb/chroma
```
*Verify it is running by visiting `http://localhost:8000/api/v1` in your browser.*

---

### Step 2: Install Backend Dependencies
Navigate to `E:\vedaai\backend` and install the vector search, file parser, and text splitter libraries:
```bash
npm install chromadb pdf-parse @langchain/textsplitters
```

---

### Step 3: Implement the Gemini Embedding Helper
Create an embedding helper function inside `E:\vedaai\backend\src\services\gemini.ts` to convert text strings into numerical vectors:

```typescript
/**
 * Generates vector embeddings for a given text chunk using Gemini
 */
export async function getVectorEmbedding(text: string): Promise<number[]> {
  try {
    const response = await ai.models.embedContent({
      model: 'text-embedding-004',
      contents: text,
    });
    
    if (!response.embedding?.values) {
      throw new Error('Failed to retrieve vector values from Gemini');
    }
    return response.embedding.values;
  } catch (error) {
    console.error('Error generating Gemini embeddings:', error);
    throw error;
  }
}
```

---

### Step 4: Implement Text Chunking & Ingestion Pipeline
When a teacher uploads a syllabus PDF or textbook during assignment creation, ingest the document in the background:
1.  **Parse**: Extract raw text using `pdf-parse`.
2.  **Chunk**: Use LangChain's `RecursiveCharacterTextSplitter` to split text into manageable blocks (e.g., chunk size of 1000 characters with a 200-character overlap).
3.  **Embed & Store**: For each chunk, generate its embedding vector and store it in ChromaDB under a collection mapped to the `assignmentId`.

Create a new service `E:\vedaai\backend\src\services\ragService.ts`:

```typescript
import { ChromaClient } from 'chromadb';
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';
import { getVectorEmbedding } from './gemini.js';

const chroma = new ChromaClient({ path: process.env.CHROMADB_URL || 'http://localhost:8000' });

export async function ingestDocument(assignmentId: string, pdfBuffer: Buffer) {
  // 1. Extract PDF Text
  const pdfData = await pdfParse(pdfBuffer);
  
  // 2. Chunk text
  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 1000,
    chunkOverlap: 200,
  });
  const chunks = await splitter.splitText(pdfData.text);

  // 3. Get Chroma collection
  const collectionName = `assignment_${assignmentId}`;
  const collection = await chroma.getOrCreateCollection({ name: collectionName });

  // 4. Generate embeddings and upload in batch
  const embeddings = await Promise.all(chunks.map(chunk => getVectorEmbedding(chunk)));
  const ids = chunks.map((_, idx) => `chunk_${idx}`);
  
  await collection.add({
    ids,
    embeddings,
    documents: chunks,
  });
  
  console.log(`Successfully ingested document into Chroma. Total chunks: ${chunks.length}`);
}
```

---

### Step 5: Semantic Retrieval & Prompt Injection
Before triggering the **Drafting Agent** inside `gemini.ts`, query ChromaDB using the assignment's main topic (e.g. `"Photosynthesis"` or `"Electrolysis"`) to fetch the most relevant textbook context:

```typescript
export async function retrieveContext(assignmentId: string, query: string, limit = 4): Promise<string> {
  try {
    const collectionName = `assignment_${assignmentId}`;
    const collection = await chroma.getCollection({ name: collectionName });
    
    // Generate embedding for the search query
    const queryEmbedding = await getVectorEmbedding(query);
    
    // Search Chroma
    const results = await collection.query({
      queryEmbeddings: [queryEmbedding],
      nResults: limit,
    });
    
    if (!results.documents || results.documents[0].length === 0) {
      return '';
    }
    
    // Concatenate the top matching passages
    return results.documents[0].filter((doc): doc is string => typeof doc === 'string').join('\n\n');
  } catch (err) {
    console.warn('RAG retrieval bypassed (collection may not exist):', err);
    return '';
  }
}
```

Inject the retrieved context directly into the prompt:
```typescript
const context = await retrieveContext(assignmentId, title);
if (context) {
  prompt += `\n\n**Retrieved Reference Context from Syllabus:**\n${context}\nUse ONLY this context to formulate the questions.`;
}
```

---

## 🗄️ 4. Data Lifecycle & Cleanup

To prevent the local disk from filling up with old collections, delete the corresponding collection when an assignment is deleted:

```typescript
export async function deleteCollection(assignmentId: string) {
  try {
    const collectionName = `assignment_${assignmentId}`;
    await chroma.deleteCollection({ name: collectionName });
    console.log(`Deleted Chroma collection: ${collectionName}`);
  } catch (err) {
    console.error('Error deleting Chroma collection:', err);
  }
}
```
*Call this function inside the `DELETE /api/assignments/:id` route handler.*
