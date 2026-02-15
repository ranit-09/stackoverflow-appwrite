import { Models } from "appwrite";

export interface CommentDocument extends Models.Document {
  content: string;
  authorId: string;
  author: Models.User;
  type: "question" | "answer";
  typeId: string;
}
