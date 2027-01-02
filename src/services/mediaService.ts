import { API_BASE, apiRequest } from "./apiClient";

export interface PresignedUploadPayload {
  uploadUrl: string;
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
  publicId: string;
  type: "authenticated";
  resourceType: "raw";
}

export type EbookFormat = "pdf" | "epub";

export interface PublicFormatMeta {
  format: EbookFormat;
  originalFilename?: string;
  mimeType: string;
  fileSize?: number;
  allowDownload: boolean;
  uploadedAt: string;
  version: number;
  status: "ready" | "processing" | "failed";
}

export interface ReadingProgressEntry {
  lastFormat?: EbookFormat;
  epubCfi?: string;
  updatedAt?: string;
}

export interface ProtectedDocument {
  id: string;
  title: string;
  slug?: string;
  subtitle?: string;
  author?: string;
  publisher?: string;
  language?: string;
  genre?: string;
  description?: string;
  fileType?: EbookFormat;
  availableFormats?: EbookFormat[];
  formats?: Partial<Record<EbookFormat, PublicFormatMeta>>;
  coverImageUrl?: string;
  price?: number;
  currency?: string;
  status?: "draft" | "published" | "archived";
  allowDownload: boolean;
  createdAt: string;
}

export const mediaService = {
  getPresignedUpload: () =>
    apiRequest<{ ok: boolean; upload: PresignedUploadPayload }>("/api/media/presign-upload", {
      method: "POST"
    }),

  async uploadPdfToCloudinary(file: File, presigned: PresignedUploadPayload): Promise<string> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("api_key", presigned.apiKey);
    formData.append("timestamp", String(presigned.timestamp));
    formData.append("signature", presigned.signature);
    formData.append("folder", presigned.folder);
    formData.append("public_id", presigned.publicId.replace(`${presigned.folder}/`, ""));
    formData.append("type", presigned.type);

    const res = await fetch(presigned.uploadUrl, {
      method: "POST",
      body: formData
    });

    if (!res.ok) {
      throw new Error("Cloudinary upload failed.");
    }

    const data = (await res.json()) as { public_id: string };
    return data.public_id;
  },

  registerDocument: (payload: {
    title: string;
    publicId: string;
    fileType?: "pdf" | "epub";
    allowDownload: boolean;
  }) =>
    apiRequest<{ ok: boolean; document: ProtectedDocument }>("/api/media", {
      method: "POST",
      body: JSON.stringify(payload)
    }),

  getCatalog: () =>
    apiRequest<{ ok: boolean; documents: ProtectedDocument[] }>("/api/media/catalog", {
      method: "GET"
    }),

  getMyPurchases: () =>
    apiRequest<{ ok: boolean; purchasedBooks: string[] }>("/api/media/my-purchases", {
      method: "GET"
    }),

  getMyLibrary: () =>
    apiRequest<{
      ok: boolean;
      documents: ProtectedDocument[];
      readingProgress: Record<string, ReadingProgressEntry>;
    }>("/api/media/my-library", {
      method: "GET"
    }),

  updateReadingProgress: (
    bookId: string,
    payload: { lastFormat?: EbookFormat; epubCfi?: string }
  ) =>
    apiRequest<{ ok: boolean }>(`/api/media/${bookId}/progress`, {
      method: "PATCH",
      body: JSON.stringify(payload)
    }),

  getFormatViewUrl: (bookId: string, format: EbookFormat) =>
    `${API_BASE}/api/media/${bookId}/formats/${format}/view`,

  getFormatDownloadUrl: (bookId: string, format: EbookFormat) =>
    `${API_BASE}/api/media/${bookId}/formats/${format}/download`,

  buyBook: (id: string) =>
    apiRequest<{ ok: boolean; purchased: boolean; message: string }>(`/api/media/${id}/buy`, {
      method: "POST"
    }),

  createPaymentOrder: (documentId: string) =>
    apiRequest<{
      ok: boolean;
      orderId: string;
      amount: number;
      currency: string;
      keyId: string;
      bookTitle: string;
    }>("/api/payments/create-order", {
      method: "POST",
      body: JSON.stringify({ documentId })
    }),

  verifyPayment: (payload: {
    documentId: string;
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) =>
    apiRequest<{ ok: boolean; purchased: boolean; message: string }>("/api/payments/verify", {
      method: "POST",
      body: JSON.stringify(payload)
    }),

  listDocuments: () =>
    apiRequest<{ ok: boolean; documents: ProtectedDocument[] }>("/api/media", {
      method: "GET"
    }),

  getViewUrl: (id: string) => `${API_BASE}/api/media/${id}/view`,

  getDownloadUrl: (id: string) => `${API_BASE}/api/media/${id}/download`
};
