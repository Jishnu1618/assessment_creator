import { ChromaClient } from 'chromadb';
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';
import { GoogleGenAI } from '@google/genai';
import { createRequire } from 'module';
import dotenv from 'dotenv';

dotenv.config();

const require = createRequire(import.meta.url);
const { PDFParse } = require('pdf-parse');

const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey });

const chromaHost = process.env.CHROMA_HOST || 'localhost';
const chromaPort = parseInt(process.env.CHROMA_PORT || '8000', 10);
const chromaClient = new ChromaClient({ host: chromaHost, port: chromaPort });

/**
 * Sanitizes an assignment ID for Chroma collection naming rules:
 * 3-63 characters, start/end with alphanumeric, contains only [a-zA-Z0-9_-]
 */
function getCollectionName(assignmentId: string): string {
  const sanitized = assignmentId.replace(/[^a-zA-Z0-9_-]/g, '_');
  return `col_${sanitized}`;
}

/**
 * Generate 3072-dimensional vector embedding for a text string using Gemini
 */
export async function getVectorEmbedding(text: string): Promise<number[]> {
  try {
    const trimmed = text.slice(0, 8000); // Guard against token limits
    const response = await ai.models.embedContent({
      model: 'gemini-embedding-001',
      contents: trimmed,
    });

    if (response?.embeddings?.[0]?.values) {
      return response.embeddings[0].values;
    }
    throw new Error('No embedding values returned by Gemini API');
  } catch (error) {
    console.error('[RAG] Failed to generate embedding for text:', error);
    throw error;
  }
}

/**
 * Extract raw text from PDF buffer or plain text buffer
 */
async function extractText(fileBuffer: Buffer, fileName: string): Promise<string> {
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.pdf')) {
    const parser = new PDFParse({ data: fileBuffer });
    try {
      await parser.load();
      const textResult = await parser.getText();
      return typeof textResult === 'string' ? textResult : (textResult?.text || '');
    } finally {
      await parser.destroy().catch(() => {});
    }
  } else {
    // Plain text, markdown, or doc text
    return fileBuffer.toString('utf-8');
  }
}

/**
 * Ingests a document, chunks it, generates vector embeddings, and indexes into ChromaDB
 */
export async function ingestDocument(
  assignmentId: string,
  fileBuffer: Buffer,
  fileName: string,
  onProgress?: (msg: string) => void
): Promise<number> {
  console.log(`[RAG] Ingesting document "${fileName}" for assignment ${assignmentId}...`);
  onProgress?.(`Extracting text from ${fileName}...`);

  const rawText = await extractText(fileBuffer, fileName);
  if (!rawText.trim()) {
    console.warn(`[RAG] Document "${fileName}" contains no extractable text.`);
    return 0;
  }

  // Split into chunks with overlap for contextual integrity
  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 1000,
    chunkOverlap: 200,
  });

  const chunks = await splitter.splitText(rawText);
  console.log(`[RAG] Document split into ${chunks.length} chunks.`);
  onProgress?.(`Generating vector embeddings for ${chunks.length} curriculum passages...`);

  const collectionName = getCollectionName(assignmentId);
  
  // Create Chroma collection without default embedding function
  const collection = await chromaClient.getOrCreateCollection({
    name: collectionName,
    embeddingFunction: null as any,
  });

  // Embed and add in batches to avoid rate limits
  const batchSize = 5;
  for (let i = 0; i < chunks.length; i += batchSize) {
    const batchChunks = chunks.slice(i, i + batchSize);
    const batchEmbeddings = await Promise.all(
      batchChunks.map((chunk) => getVectorEmbedding(chunk))
    );
    const batchIds = batchChunks.map((_, idx) => `chunk_${i + idx}`);
    const batchMetadatas = batchChunks.map((_, idx) => ({
      source: fileName,
      chunkIndex: i + idx,
    }));

    await collection.add({
      ids: batchIds,
      embeddings: batchEmbeddings,
      documents: batchChunks,
      metadatas: batchMetadatas,
    });
  }

  console.log(`[RAG] Successfully indexed ${chunks.length} chunks in collection "${collectionName}".`);
  onProgress?.(`Indexed ${chunks.length} curriculum chunks in ChromaDB.`);
  return chunks.length;
}

/**
 * Query ChromaDB for the most relevant context chunks matching the assignment title/topic
 */
export async function retrieveRelevantContext(
  assignmentId: string,
  query: string,
  topK = 4
): Promise<string> {
  try {
    const collectionName = getCollectionName(assignmentId);
    let collection;
    try {
      collection = await chromaClient.getCollection({
        name: collectionName,
        embeddingFunction: null as any,
      });
    } catch {
      // Collection does not exist (e.g. no syllabus uploaded for this assignment)
      return '';
    }

    console.log(`[RAG] Querying vector DB for topic: "${query}" (topK=${topK})...`);
    const queryVector = await getVectorEmbedding(query);

    const results = await collection.query({
      queryEmbeddings: [queryVector],
      nResults: topK,
    });

    const documents = results.documents?.[0] || [];
    const validDocs = documents.filter((doc): doc is string => typeof doc === 'string' && doc.trim().length > 0);

    if (validDocs.length === 0) {
      return '';
    }

    console.log(`[RAG] Retrieved ${validDocs.length} relevant excerpts.`);
    return validDocs.map((doc, idx) => `[Excerpt ${idx + 1}]:\n${doc}`).join('\n\n');
  } catch (error) {
    console.warn('[RAG] Vector context retrieval bypassed due to error:', error);
    return '';
  }
}

/**
 * Delete collection when assignment is deleted
 */
export async function deleteCollection(assignmentId: string): Promise<void> {
  try {
    const collectionName = getCollectionName(assignmentId);
    await chromaClient.deleteCollection({ name: collectionName });
    console.log(`[RAG] Deleted Chroma collection "${collectionName}".`);
  } catch (error: any) {
    // Ignore if collection not found
    if (!error?.message?.includes('does not exist')) {
      console.warn(`[RAG] Could not delete collection for ${assignmentId}:`, error);
    }
  }
}
