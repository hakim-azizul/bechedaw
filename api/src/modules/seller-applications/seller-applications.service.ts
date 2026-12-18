import { MongoServerError, ObjectId, type ClientSession } from "mongodb";
import { client } from "../../config/mongo.js";
import { HttpError } from "../../middleware/errors.js";
import { pageMeta } from "../../middleware/pagination.js";
import { notify } from "../notifications/notifications.service.js";
import { verifyDocument } from "../uploads/uploads.service.js";
import { users, type User } from "../users/users.model.js";
import { applications, newApplication, type SellerApplication } from "./seller-applications.model.js";
import type { ApplyInput, ListByStatusInput } from "./seller-applications.validation.js";

const notFound = () => new HttpError(404, "ERR_NOT_FOUND", "This application does not exist.");
const alreadySeller = () => new HttpError(403, "ERR_ROLE_FORBIDDEN", "You are already a seller.");
const alreadyDecided = () =>
  new HttpError(409, "ERR_STALE_APPLICATION", "This application has already been decided.");

// Applies for the first time, or again after a rejection. The old application stays as history.
export async function apply(user: User, input: ApplyInput) {
  if (user.sellerStatus === "approved") {
    throw alreadySeller();
  }
  const { nidOrDocument, ...business } = input;
  const application = newApplication({
    userId: user._id,
    ...business,
    nidOrDocument: nidOrDocument ? await verifyDocument(nidOrDocument) : null,
  });

  try {
    await inTransaction(async (session) => {
      await applications.insertOne(application, { session });
      // A rejected seller is pending again. A buyer stays a buyer until the approval.
      const { matchedCount } = await users.updateOne(
        { _id: user._id, sellerStatus: { $ne: "approved" } },
        {
          $set: {
            ...(user.role === "seller" && { ...business, sellerStatus: "pending" }),
            updatedAt: new Date(),
          },
        },
        { session },
      );
      if (!matchedCount) throw alreadySeller(); // approved a moment ago
    });
  } catch (err) {
    // A unique index allows one pending application per user.
    if (err instanceof MongoServerError && err.code === 11000) {
      throw new HttpError(409, "ERR_APPLICATION_PENDING", "You already have an application in review.");
    }
    throw err;
  }
  return { id: application._id, status: application.status, nidOrDocument: application.nidOrDocument };
}

export async function reapply(_id: ObjectId, user: User, input: ApplyInput) {
  const previous = await applications.findOne({ _id, userId: user._id });
  if (!previous) throw notFound();
  return apply(user, input);
}

// The newest application shows where the user stands now.
export async function getMine(user: User) {
  const application = await applications.findOne(
    { userId: user._id },
    { sort: { createdAt: -1 }, projection: { userId: 0, reviewedBy: 0 } },
  );
  if (!application) throw notFound();
  return application;
}

export async function attachDocument(_id: ObjectId, user: User, publicId: string) {
  const own = { _id, userId: user._id };
  const check = (application: SellerApplication | null) => {
    if (!application) throw notFound();
    if (application.status !== "pending") throw alreadyDecided();
    if (application.nidOrDocument) {
      throw new HttpError(409, "ERR_DOCUMENT_ALREADY_SET", "This application already has a document.");
    }
  };
  check(await applications.findOne(own));

  const nidOrDocument = await verifyDocument(publicId);
  const updated = await applications.findOneAndUpdate(
    { ...own, status: "pending", nidOrDocument: null },
    { $set: { nidOrDocument } },
    { returnDocument: "after" },
  );
  if (!updated) check(await applications.findOne(own)); // changed while the file was checked
  return { nidOrDocument };
}

export async function listApplications({ status, page, limit }: ListByStatusInput) {
  const filter = status ? { status } : {};
  const [data, total] = await Promise.all([
    applications
      .aggregate([
        { $match: filter },
        { $sort: { createdAt: -1, _id: -1 } },
        { $skip: (page - 1) * limit },
        { $limit: limit },
        {
          $lookup: {
            from: "users",
            localField: "userId",
            foreignField: "_id",
            as: "user",
            pipeline: [{ $project: { name: 1, email: 1, role: 1, isBanned: 1 } }],
          },
        },
        { $set: { user: { $first: "$user" } } },
        { $project: { userId: 0, reviewedBy: 0 } },
      ])
      .toArray(),
    applications.countDocuments(filter),
  ]);
  return { data, meta: pageMeta({ page, limit }, total) };
}

// Application, user and notification change together or not at all (Q-49). When two admins decide at
// the same moment, the second one no longer finds a pending application.
export async function approve(_id: ObjectId, admin: User) {
  await inTransaction(async (session) => {
    const application = await applications.findOneAndUpdate(
      { _id, status: "pending", nidOrDocument: { $ne: null } },
      { $set: { status: "approved", reviewedBy: admin._id, reviewedAt: new Date() } },
      { session, returnDocument: "after" },
    );
    if (!application) {
      const current = await applications.findOne({ _id }, { session });
      if (!current) throw notFound();
      if (current.status !== "pending") throw alreadyDecided();
      throw new HttpError(409, "ERR_APPLICATION_INCOMPLETE", "The applicant has not uploaded a document yet.");
    }
    const user = await users.findOne({ _id: application.userId, role: { $ne: "admin" } }, { session });
    if (!user) throw alreadyDecided();
    await makeSeller(user, application, session);
  });
  return { status: "approved", role: "seller" };
}

export async function reject(_id: ObjectId, admin: User, reason: string) {
  await inTransaction(async (session) => {
    const application = await applications.findOneAndUpdate(
      { _id, status: "pending" },
      {
        $set: { status: "rejected", rejectionReason: reason, reviewedBy: admin._id, reviewedAt: new Date() },
      },
      { session },
    );
    if (!application) {
      throw (await applications.findOne({ _id }, { session })) ? alreadyDecided() : notFound();
    }
    // Someone who registered as a seller becomes a rejected seller. A buyer simply stays a buyer.
    await users.updateOne(
      { _id: application.userId, role: "seller" },
      { $set: { sellerStatus: "rejected", updatedAt: new Date() } },
      { session },
    );
    await notify(
      {
        userId: application.userId,
        type: "application_rejected",
        title: "Seller application rejected",
        message: `Reason: ${reason} You can apply again.`,
        relatedId: _id,
      },
      session,
    );
  });
  return { status: "rejected" };
}

// Makes a user a seller without a review. An open application is closed as approved; otherwise an
// approved one is added, so every seller has an application on record (Q-17).
export async function promote(userId: ObjectId, admin: User) {
  await inTransaction(async (session) => {
    const user = await users.findOne({ _id: userId }, { session });
    if (!user) throw new HttpError(404, "ERR_NOT_FOUND", "This user does not exist.");
    if (user.role === "admin") {
      throw new HttpError(403, "ERR_ADMIN_PROTECTED", "An admin cannot become a seller.");
    }
    if (user.isBanned) throw new HttpError(409, "ERR_CONFLICT", "This user is banned. Unban them first.");
    if (user.sellerStatus === "approved") {
      throw new HttpError(409, "ERR_CONFLICT", "This user is already a seller.");
    }

    const decision = { status: "approved", reviewedBy: admin._id, reviewedAt: new Date() } as const;
    let application = await applications.findOneAndUpdate(
      { userId, status: "pending" },
      { $set: decision },
      { session, returnDocument: "after" },
    );
    if (!application) {
      application = newApplication({
        userId,
        businessName: user.businessName ?? user.name,
        businessDescription: user.businessDescription,
        ...decision,
      });
      await applications.insertOne(application, { session });
    }
    await makeSeller(user, application, session);
  });
  return { role: "seller", sellerStatus: "approved" };
}

async function makeSeller(user: User, application: SellerApplication, session: ClientSession) {
  const { businessName, businessDescription } = application;
  await users.updateOne(
    { _id: user._id },
    {
      $set: {
        role: "seller",
        sellerStatus: "approved",
        // Someone who registered as a seller already has these, and may have edited them since.
        ...(user.role === "user" && { businessName, businessDescription }),
        updatedAt: new Date(),
      },
    },
    { session },
  );
  await notify(
    {
      userId: user._id,
      type: "application_approved",
      title: "You are now a seller",
      message: "Your seller account is approved. You can create your first listing.",
      relatedId: application._id,
    },
    session,
  );
}

function inTransaction(work: (session: ClientSession) => Promise<void>) {
  return client.withSession((session) => session.withTransaction(work));
}
