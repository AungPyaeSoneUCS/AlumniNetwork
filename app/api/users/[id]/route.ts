// file: app/api/users/[id]/route.ts

import mongoose from "mongoose";
import { NextResponse } from "next/server";

import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

function cleanUserResponse(userObject: any) {
  const { password, batch, personalContact, professionalContact, skills, projects, ...safeUser } =
    userObject;

  return {
    ...safeUser,
    _id: String(userObject._id),

    name: userObject.name || "",
    email: userObject.email || "",
    bio: userObject.bio || "",
    department: userObject.department || "",
    graduatedYear: userObject.graduatedYear || null,
    image: userObject.image || "",

    contactInfo: {
      phone: userObject.contactInfo?.phone || "",
      email: userObject.contactInfo?.email || "",
      address: userObject.contactInfo?.address || "",
      telegram: userObject.contactInfo?.telegram || "",
      viber: userObject.contactInfo?.viber || "",
      company: userObject.contactInfo?.company || "",
      position: userObject.contactInfo?.position || "",
    },

    experiences: Array.isArray(userObject.experiences)
      ? userObject.experiences
      : [],

    socialLinks: {
      facebook: userObject.socialLinks?.facebook || "",
      telegram: userObject.socialLinks?.telegram || "",
      twitter: userObject.socialLinks?.twitter || "",
      line: userObject.socialLinks?.line || "",
      linkedin: userObject.socialLinks?.linkedin || "",
      github: userObject.socialLinks?.github || "",
      website: userObject.socialLinks?.website || "",
    },

    isProfilePublic: true,
    profileVisibility: "public",
  };
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "Invalid user id" },
        { status: 400 }
      );
    }

    const user = await User.findOne({
      _id: id,
      $or: [
        { isProfilePublic: true },
        { isProfilePublic: { $exists: false } },
      ],
    })
      .select("-password -batch -personalContact -professionalContact -skills -projects")
      .lean();

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(cleanUserResponse(user));
  } catch (error) {
    console.error("GET /api/users/[id] error:", error);

    return NextResponse.json(
      { error: "Failed to load user profile" },
      { status: 500 }
    );
  }
}