export interface ProcessedImage {
  data: string; // Base64
  mimeType: string;
}

export interface ImageUploadState {
  file: File | null;
  preview: string | null; // Base64
  base64Data: string | null; // Raw base64 data without prefix
  mimeType: string;
}

export enum ProcessingStatus {
  IDLE = 'IDLE',
  PROCESSING = 'PROCESSING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}
