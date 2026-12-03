export interface ImgbbUploadResponse {
  url?: string;
  error?: string;
}

export interface ImgbbApiPayload {
  success?: boolean;
  data?: {
    url?: string;
    display_url?: string;
  };
  error?: {
    message?: string;
  };
}
