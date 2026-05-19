// file: app/api/connections/list/route.ts

import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";

import User from "@/models/User";
import FriendRequest from "@/models/FriendRequest";

type SocialLinks = {
  facebook?: string;
  telegram?: string;
  twitter?: string;
  line?: string;
  linkedin?: string;
  github?: string;
  website?: string;
};

type ContactInfo = {
  phone?: string;
  email?: string;
  address?: string;
  telegram?: string;
  viber?: string;
  company?: string;
  position?: string;
};

function cleanString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function cleanImage(image: unknown) {
  const value = cleanString(image);

  if (!value) return "";

  // Keep normal URLs, local paths, Google images, uploads, and base64/data images.
  return value;
}

function cleanSocialLinks(socialLinks?: SocialLinks) {
  return {
    facebook: cleanString(socialLinks?.facebook),
    telegram: cleanString(socialLinks?.telegram),
    twitter: cleanString(socialLinks?.twitter),
    line: cleanString(socialLinks?.line),
    linkedin: cleanString(socialLinks?.linkedin),
    github: cleanString(socialLinks?.github),
    website: cleanString(socialLinks?.website),
  };
}

function cleanContact(contact?: ContactInfo) {
  return {
    phone: cleanString(contact?.phone),
    email: cleanString(contact?.email),
    address: cleanString(contact?.address),
    telegram: cleanString(contact?.telegram),
    viber: cleanString(contact?.viber),
    company: cleanString(contact?.company),
    position: cleanString(contact?.position),
  };
}

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const currentUser = await User.findOne({
      email: session.user.email,
    }).select("_id");

    if (!currentUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const userFields = `
      name
      email
      image
      bio
      department
      batch
      graduatedYear
      contactInfo
      personalContact
      professionalContact
      socialLinks
      createdAt
      updatedAt
    `;

    const connections = await FriendRequest.find({
      status: "accepted",
      $or: [{ sender: currentUser._id }, { receiver: currentUser._id }],
    })
      .populate("sender", userFields)
      .populate("receiver", userFields)
      .sort({ updatedAt: -1 })
      .lean();

    const users = connections
      .map((connection: any) => {
        if (!connection.sender || !connection.receiver) return null;

        const isSender =
          String(connection.sender._id) === String(currentUser._id);

        const user = isSender ? connection.receiver : connection.sender;

        return {
          _id: String(user._id),

          name: cleanString(user.name),
          email: cleanString(user.email),
          image: cleanImage(user.image),

          bio: cleanString(user.bio),
          department: cleanString(user.department),
          batch: cleanString(user.batch),
          graduatedYear: user.graduatedYear || null,

          contactInfo: cleanContact(user.contactInfo),
          personalContact: cleanContact(user.personalContact),
          professionalContact: cleanContact(user.professionalContact),

          socialLinks: cleanSocialLinks(user.socialLinks),

          connectedAt: connection.updatedAt || connection.createdAt || null,
        };
      })
      .filter(Boolean);

    return NextResponse.json(users);
  } catch (error) {
    console.error("Connections API Error:", error);

    return NextResponse.json(
      { error: "Failed to load connections" },
      { status: 500 }
    );
  }
}