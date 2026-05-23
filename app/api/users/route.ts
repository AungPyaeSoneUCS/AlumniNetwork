// file: app/api/users/route.ts

import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

function cleanUser(user: any) {
  const {
    password,
    batch,
    personalContact,
    professionalContact,
    skills,
    projects,
    ...safeUser
  } = user;

  return {
    ...safeUser,
    _id: String(user._id),

    name: user.name || "",
    email: user.email || "",
    image: user.image || "",
    bio: user.bio || "",
    graduatedYear: user.graduatedYear || null,
    department: user.department || "",

    contactInfo: {
      phone: user.contactInfo?.phone || "",
      email: user.contactInfo?.email || "",
      address: user.contactInfo?.address || "",
      company: user.contactInfo?.company || "",
      position: user.contactInfo?.position || "",
    },

    experiences: Array.isArray(user.experiences)
      ? user.experiences.map((item: any) => ({
          company: item.company || "",
          position: item.position || "",
          employmentType: item.employmentType || "",
          location: item.location || "",
          phone: item.phone || "",
          email: item.email || "",
          salary: item.salary || "",
          website: item.website || "",
          startDate: item.startDate || "",
          endDate: item.isCurrent ? "" : item.endDate || "",
          isCurrent: Boolean(item.isCurrent),
          description: item.description || "",
        }))
      : [],

    socialLinks: {
      facebook: user.socialLinks?.facebook || "",
      telegram: user.socialLinks?.telegram || "",
      instagram: user.socialLinks?.instagram || "",
      youtube: user.socialLinks?.youtube || "",
      linkedin: user.socialLinks?.linkedin || "",
      github: user.socialLinks?.github || "",
      tiktok: user.socialLinks?.tiktok || "",
      viber: user.socialLinks?.viber || "",
      line: user.socialLinks?.line || "",
      x: user.socialLinks?.x || "",
      whatsapp: user.socialLinks?.whatsapp || "",
    },

    isProfilePublic: true,
    profileVisibility: "public",
  };
}

export async function GET(req: Request) {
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

    const { searchParams } = new URL(req.url);

    const q = searchParams.get("q") || "";
    const year = searchParams.get("year") || "";
    const major = searchParams.get("major") || "";

    const query: any = {
      _id: { $ne: currentUser._id },
      $or: [
        { isProfilePublic: true },
        { isProfilePublic: { $exists: false } },
      ],
    };

    if (q) {
      query.$and = [
        {
          $or: [
            { name: { $regex: q, $options: "i" } },
            { email: { $regex: q, $options: "i" } },
          ],
        },
      ];
    }

    if (year) {
      query.graduatedYear = Number(year);
    }

    if (major) {
      query.department = major;
    }

    const users = await User.find(query)
      .select(
        "-password -batch -personalContact -professionalContact -skills -projects"
      )
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(users.map(cleanUser));
  } catch (error) {
    console.error("GET /api/users error:", error);

    return NextResponse.json(
      { error: "Failed to load users" },
      { status: 500 }
    );
  }
}