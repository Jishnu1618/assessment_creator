import { Router, Request, Response } from 'express';
import multer from 'multer';
import Assignment from '../models/Assignment.js';
import { generatePDFBuffer } from '../services/pdf.js';
import { wsManager } from '../services/wsManager.js';
import { generateAssignmentPaper } from '../services/gemini.js';
import { ingestDocument, deleteCollection } from '../services/ragService.js';

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 30 * 1024 * 1024 }, // 30 MB max file size
});

// GET all assignments
router.get('/', async (req: Request, res: Response) => {
  try {
    const assignments = await Assignment.find().sort({ createdAt: -1 });
    res.json(assignments);
  } catch (error: any) {
    console.error('Error fetching assignments:', error);
    res.status(500).json({ message: 'Internal Server Error', error: error.message });
  }
});

// GET single assignment
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }
    res.json(assignment);
  } catch (error: any) {
    console.error('Error fetching assignment:', error);
    res.status(500).json({ message: 'Internal Server Error', error: error.message });
  }
});

// GET PDF compilation of assignment
router.get('/:id/pdf', async (req: Request, res: Response) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    if (!assignment.generatedPaper) {
      return res.status(400).json({ message: 'Assignment paper has not been generated yet.' });
    }

    console.log(`Generating PDF for assignment ${assignment._id}...`);
    const pdfBuffer = await generatePDFBuffer(assignment);

    // Set headers for download / viewing in browser
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="Assignment-${assignment._id}.pdf"`);
    res.send(pdfBuffer);
  } catch (error: any) {
    console.error('Error compiling PDF:', error);
    res.status(500).json({ message: 'Failed to compile PDF', error: error.message });
  }
});

// POST create new assignment with optional file upload (RAG indexing)
router.post('/', upload.single('file'), async (req: Request, res: Response) => {
  try {
    const body = req.body;
    let questionTypes = body.questionTypes;
    if (typeof questionTypes === 'string') {
      try {
        questionTypes = JSON.parse(questionTypes);
      } catch {
        questionTypes = [];
      }
    }

    const { title, className, subject, dueDate, additionalInfo, language, schoolName } = body;
    let uploadedFileName = body.uploadedFileName;
    let uploadedFileSize = body.uploadedFileSize;

    const fileBuffer = req.file?.buffer;
    const fileOriginalName = req.file?.originalname;

    if (req.file) {
      uploadedFileName = req.file.originalname;
      const sizeKb = (req.file.size / 1024).toFixed(1);
      uploadedFileSize = `${sizeKb} KB`;
    }

    if (!title || !dueDate || !questionTypes || !Array.isArray(questionTypes)) {
      return res.status(400).json({ message: 'Missing required parameters: title, dueDate, or questionTypes' });
    }

    const now = new Date();
    const assignedDate = `${String(now.getDate()).padStart(2, '0')}-${String(now.getMonth() + 1).padStart(2, '0')}-${now.getFullYear()}`;

    const assignment = new Assignment({
      title,
      className: className || 'Class: 8th',
      subject: subject || 'Science',
      assignedDate,
      dueDate,
      status: 'pending',
      progress: 0,
      uploadedFileName,
      uploadedFileSize,
      questionTypes,
      additionalInfo,
    });

    const savedAssignment = await assignment.save();
    const assignmentId = savedAssignment._id.toString();
    
    // Process asynchronously with multi-agent + RAG pipeline
    const processAssignment = async () => {
      try {
        console.log(`[Agent Orchestrator] Starting multi-agent pipeline for assignment ${assignmentId}...`);
        
        // 1. RAG Ingestion if a curriculum document was uploaded
        if (fileBuffer && fileOriginalName) {
          try {
            wsManager.sendProgress(assignmentId, 10, 'generating', `[Syllabus Analyst Agent] Ingesting "${fileOriginalName}" into ChromaDB...`);
            await ingestDocument(assignmentId, fileBuffer, fileOriginalName, (msg) => {
              wsManager.sendProgress(assignmentId, 15, 'generating', `[Syllabus Analyst Agent] ${msg}`);
            });
          } catch (ragError) {
            console.error(`[RAG] Failed to index document into ChromaDB:`, ragError);
            wsManager.sendProgress(assignmentId, 15, 'generating', `[Syllabus Analyst Agent] Direct parsing fallback active...`);
          }
        }

        // 2. Generate assignment with Chroma context retrieval
        const generatedPaper = await generateAssignmentPaper({
          assignmentId,
          title,
          className: savedAssignment.className,
          subject: savedAssignment.subject,
          schoolName,
          questionTypes,
          additionalInfo,
          language: language || 'English',
          onProgress: async (status, percentage) => {
            await Assignment.findByIdAndUpdate(assignmentId, { progress: percentage });
            wsManager.sendProgress(assignmentId, percentage, 'generating', status);
          }
        });
        
        const updatedAssignment = await Assignment.findByIdAndUpdate(
          assignmentId,
          { status: 'completed', progress: 100, generatedPaper },
          { new: true }
        );
        console.log(`Successfully completed generation for assignment ${assignmentId}`);
        wsManager.sendJobCompleted(assignmentId, updatedAssignment);
      } catch (error: any) {
        console.error(`Failed to generate paper for assignment ${assignmentId}:`, error);
        await Assignment.findByIdAndUpdate(assignmentId, { status: 'failed', progress: 100 });
        wsManager.sendProgress(assignmentId, 100, 'failed', 'Generation failed');
      }
    };

    processAssignment();

    res.status(201).json({
      jobId: assignmentId,
      assignmentId: assignmentId,
      _id: assignmentId,
    });
  } catch (error: any) {
    console.error('Error creating assignment:', error);
    res.status(500).json({ message: 'Internal Server Error', error: error.message });
  }
});

// DELETE assignment & clean up ChromaDB vector collection
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const assignment = await Assignment.findByIdAndDelete(id);
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    // Clean up corresponding Chroma collection
    await deleteCollection(id);

    res.json({ message: 'Assignment deleted successfully', id });
  } catch (error: any) {
    console.error('Error deleting assignment:', error);
    res.status(500).json({ message: 'Internal Server Error', error: error.message });
  }
});

export default router;
