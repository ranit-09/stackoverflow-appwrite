import { answerCollection, db, questionCollection, voteCollection } from "@/models/name";
import { databases, users } from "@/models/server/config";
import { UserPrefs } from "@/store/Auth";
import { NextRequest, NextResponse } from "next/server";
import { ID, Query } from "node-appwrite";


export async function POST(request: NextRequest) {
  try {

    // Get request data
    const { votedById, voteStatus, type, typeId } =
      await request.json();


    // Find existing vote
    const voteRes = await databases.listDocuments(
      db,
      voteCollection,
      [
        Query.equal("type", type),
        Query.equal("typeId", typeId),
        Query.equal("votedById", votedById),
        Query.limit(1),
      ]
    );

    const prevVote = voteRes.documents[0];

    // Get post author once
    const post = await databases.getDocument(
      db,
      type === "question"
        ? questionCollection
        : answerCollection,
      typeId
    );

    const authorId = post.authorId;

    const authorPrefs =
      await users.getPrefs<UserPrefs>(authorId);

    let reputation = Number(authorPrefs.reputation || 0);

    // Remove previous vote if exists
    if (prevVote) {
      await databases.deleteDocument(
        db,
        voteCollection,
        prevVote.$id
      );

      // undo previous reputation
      reputation +=
        prevVote.voteStatus === "upvoted" ? -1 : +1;
    }

    // If same vote clicked → withdraw
    if (prevVote && prevVote.voteStatus === voteStatus) {
      await users.updatePrefs<UserPrefs>(authorId, {
        reputation,
      });

      return await sendVoteResult(
        type,
        typeId,
        null,
        "Vote Withdrawn"
      );
    }

    // Create new vote
    const newVote = await databases.createDocument(
      db,
      voteCollection,
      ID.unique(),
      {
        type,
        typeId,
        voteStatus,
        votedById,
      }
    );

    // apply new reputation
    reputation += voteStatus === "upvoted" ? +1 : -1;

    await users.updatePrefs<UserPrefs>(authorId, {
      reputation,
    });

    return await sendVoteResult(
      type,
      typeId,
      newVote,
      prevVote ? "Vote Status Updated" : "Voted"
    );
  } catch (error: any) {
    return NextResponse.json(
      { message: error?.message || "Voting error" },
      { status: error?.code || 500 }
    );
  }
}


   //Helper → calculate vote score
async function sendVoteResult(
  type: string,
  typeId: string,
  document: any,
  message: string
) {
  const [upvotes, downvotes] = await Promise.all([
    databases.listDocuments(db, voteCollection, [
      Query.equal("type", type),
      Query.equal("typeId", typeId),
      Query.equal("voteStatus", "upvoted"),
    ]),
    databases.listDocuments(db, voteCollection, [
      Query.equal("type", type),
      Query.equal("typeId", typeId),
      Query.equal("voteStatus", "downvoted"),
    ]),
  ]);

  return NextResponse.json(
    {
      data: {
        document,
        voteResult: upvotes.total - downvotes.total,
      },
      message,
    },
    { status: 200 }
  );
}

















/* 
export async function POST(request: NextRequest) {
    try {

        //grab the data
        const { votedById, voteStatus, type, typeId } = await request.json();

        //list documents
        const response = await databases.listDocuments(db, voteCollection, [
            Query.equal("type", type),
            Query.equal("typeId", typeId),
            Query.equal("votedById", votedById),
        ]);

        if (response.documents.length > 0) {
            await databases.deleteDocument(db, voteCollection, response.documents[0].$id);

            // Decrease the reputation of the question/answer author
            const questionOrAnswer = await databases.getDocument(
                db,
                type === "question" ? questionCollection : answerCollection,
                typeId
            );

            const authorPrefs = await users.getPrefs<UserPrefs>(questionOrAnswer.authorId);

            await users.updatePrefs<UserPrefs>(questionOrAnswer.authorId, {
                reputation:
                    response.documents[0].voteStatus === "upvoted"
                        ? Number(authorPrefs.reputation) - 1
                        : Number(authorPrefs.reputation) + 1,
            });
        }

        // that means prev vote does not exists or voteStatus changed
        if (response.documents[0]?.voteStatus !== voteStatus) {
            const doc = await databases.createDocument(db, voteCollection, ID.unique(), {
                type,
                typeId,
                voteStatus,
                votedById,
            });

            // Increate/Decrease the reputation of the question/answer author accordingly
            const questionOrAnswer = await databases.getDocument(
                db,
                type === "question" ? questionCollection : answerCollection,
                typeId
            );

            const authorPrefs = await users.getPrefs<UserPrefs>(questionOrAnswer.authorId);

            // if vote was present
            if (response.documents[0]) {
                await users.updatePrefs<UserPrefs>(questionOrAnswer.authorId, {
                    reputation:
                        // that means prev vote was "upvoted" and new value is "downvoted" so we have to decrease the reputation
                        response.documents[0].voteStatus === "upvoted"
                            ? Number(authorPrefs.reputation) - 1
                            : Number(authorPrefs.reputation) + 1,
                });
            } else {
                await users.updatePrefs<UserPrefs>(questionOrAnswer.authorId, {
                    reputation:
                        // that means prev vote was "upvoted" and new value is "downvoted" so we have to decrease the reputation
                        voteStatus === "upvoted"
                            ? Number(authorPrefs.reputation) + 1
                            : Number(authorPrefs.reputation) - 1,
                });
            }

            const [upvotes, downvotes] = await Promise.all([
                databases.listDocuments(db, voteCollection, [
                    Query.equal("type", type),
                    Query.equal("typeId", typeId),
                    Query.equal("voteStatus", "upvoted"),
                    Query.limit(1), // for optimization as we only need total
                ]),
                databases.listDocuments(db, voteCollection, [
                    Query.equal("type", type),
                    Query.equal("typeId", typeId),
                    Query.equal("voteStatus", "downvoted"),
                    Query.limit(1), // for optimization as we only need total
                ]),
            ]);

            return NextResponse.json(
                {
                    data: { document: doc, voteResult: upvotes.total - downvotes.total },
                    message: response.documents[0] ? "Vote Status Updated" : "Voted",
                },
                {
                    status: 201,
                }
            );
        }

        const [upvotes, downvotes] = await Promise.all([
            databases.listDocuments(db, voteCollection, [
                Query.equal("type", type),
                Query.equal("typeId", typeId),
                Query.equal("voteStatus", "upvoted"),
                Query.equal("votedById", votedById),
                Query.limit(1), // for optimization as we only need total
            ]),
            databases.listDocuments(db, voteCollection, [
                Query.equal("type", type),
                Query.equal("typeId", typeId),
                Query.equal("voteStatus", "downvoted"),
                Query.equal("votedById", votedById),
                Query.limit(1), // for optimization as we only need total
            ]),
        ]);

        return NextResponse.json(
            {
                data: { 
                    document: null, voteResult: upvotes.total - downvotes.total 
                },
                message: "Vote Withdrawn",
            },
            {
                status: 200,
            }
        );
    } catch (error: any) {
        return NextResponse.json(
            { message: error?.message || "Error deleting answer" },
            { status: error?.status || error?.code || 500 }
        );
    }
}
 */