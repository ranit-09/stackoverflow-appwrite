import { Models } from "appwrite";

export interface QuestionDocument extends Models.Document {
    title: string;
    content: string;
    tags: string[];
    authorId: string;
    attachmentId?: string;
}
