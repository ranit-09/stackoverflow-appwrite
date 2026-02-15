import { Models } from "appwrite";

export interface AnswerDocument extends Models.Document {
  content: string;
  authorId: string;
  questionId: string;

  author: {
    $id: string;
    name: string;
    reputation: number;
  };

  comments: Models.DocumentList<Models.Document>;
  upvotesDocuments: Models.DocumentList<Models.Document>;
  downvotesDocuments: Models.DocumentList<Models.Document>;
}

