export interface UploadResponse {
  imageId: string;
}

export interface UploadError {
  error: string;
}

export type UploadResult = UploadResponse | UploadError;

export function isUploadError(result: UploadResult): result is UploadError {
  return "error" in result;
}
