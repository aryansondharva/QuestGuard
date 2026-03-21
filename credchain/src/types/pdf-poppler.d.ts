declare module 'pdf-poppler' {
  export interface ConvertOptions {
    format?: 'png' | 'jpeg' | 'jpg';
    out_dir?: string;
    out_prefix?: string;
    page?: number | null;
    width?: number;
    height?: number;
  }

  export function convert(buffer: Buffer, options: ConvertOptions): Promise<string[]>;
}
