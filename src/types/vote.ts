import { Models } from "appwrite";

type VoteDocument = Models.Document & {
  voteStatus: "upvoted" | "downvoted";
  type: "question" | "answer";
  typeId: string;
  votedById: string;
};
