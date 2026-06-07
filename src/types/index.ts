export interface TemplateField {
  key: string;
  label: string;
  type: string;
  required: boolean;
}

export interface Template {
  id: string;
  name: string;
  fields: TemplateField[];
}

export interface GenerateRequest {
  templateId: string;
  data: Record<string, string>;
  insertPdfUrl?: string;
}
