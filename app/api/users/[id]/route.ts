// file: app/api/users/[id]/route.ts

import mongoose from "mongoose";
import { NextResponse } from "next/server";

import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

function cleanUserResponse(userObject: any) {
  return {
    ...userObject,
    _id: String(userObject._id),

    batch: userObject.batch || "",
    bio: userObject.bio || "",
    department: userObject.department || "",
    graduatedYear: userObject.graduatedYear || null,
    image: userObject.image || "",

    personalContact: {
      phone: userObject.personalContact?.phone || "",
      email: userObject.personalContact?.email || "",
      address: userObject.personalContact?.address || "",
    },

    professionalContact: {
      company: userObject.professionalContact?.company || "",
      position: userObject.professionalContact?.position || "",
      email: userObject.professionalContact?.email || "",
      phone: userObject.professionalContact?.phone || "",
    },

    experiences: Array.isArray(userObject.experiences)
      ? userObject.experiences
      : [],

    skills: Array.isArray(userObject.skills) ? userObject.skills : [],

    projects: Array.isArray(userObject.projects) ? userObject.projects : [],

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
      isProfilePublic: true,
    })
      .select("-password")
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