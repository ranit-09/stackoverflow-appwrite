import { Models } from "node-appwrite";

export interface QuestionDocument extends Models.Document {
  title: string;
  content: string;
  tags: string[];
  authorId: string;

  totalVotes: number;
  totalAnswers: number;
  author: {
    $id: string;
    name: string;
    reputation: number;
  };
}
