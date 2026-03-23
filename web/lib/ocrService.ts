/**
 * Server-side OCR Service
 * Handles document upload and processing through the backend API
 */

export interface OCRResult {
  text: string;
  confidence: number;
  extractedData?: {
    plaintiff?: string;
    defendant?: string;
    courtJurisdiction?: string;
    caseNumber?: string;
    serviceAddress?: string;
  };
}

export interface ProcessDocumentResponse {
  success: boolean;
  caseId: string;
  ocr: OCRResult;
  message: string;
}

/**
 * Upload and process a document through the server-side OCR endpoint
 * Supports PDF, JPEG, PNG, and WebP formats
 */
export const processDocument = async (
  file: File,
  caseId: string
): Promise<ProcessDocumentResponse> => {
  try {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('caseId', caseId);

    const response = await fetch('/api/ocr/process-document', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to process document');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error processing document:', error);
    throw error;
  }
};

/**
 * Upload a document to Supabase storage for long-term archival
 */
export const uploadDocumentToStorage = async (
  file: File,
  caseId: string,
  bucket = 'case_documents'
): Promise<string> => {
  try {
    // Import Supabase dynamically to avoid build-time issues
    const { supabase } = await import('@/lib/supabase');

    const fileName = `${caseId}/${Date.now()}_${file.name}`;

    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (error) throw error;

    // Return the public URL
    const { data: publicData } = supabase.storage
      .from(bucket)
      .getPublicUrl(data.path);

    return publicData.publicUrl;
  } catch (error) {
    console.error('Error uploading document:', error);
    throw error;
  }
};

/**
 * Process document and save  the results to the case
 */
export const processAndSaveDocument = async (
  file: File,
  caseId: string
): Promise<ProcessDocumentResponse> => {
  try {
    // Step 1: Process document through OCR
    const ocrResult = await processDocument(file, caseId);

    // Step 2: Upload original file to storage
    const documentUrl = await uploadDocumentToStorage(file, caseId);

    // Step 3: Save OCR results to case (done by CaseDetails component)
    // Return the results for the component to save

    return {
      ...ocrResult,
      ocr: {
        ...ocrResult.ocr,
        // Add document URL for reference
        extractedData: {
          ...ocrResult.ocr.extractedData,
        },
      },
    };
  } catch (error) {
    console.error('Error processing and saving document:', error);
    throw error;
  }
};
