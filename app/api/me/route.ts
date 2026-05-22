// file: app/api/me/route.ts

import { NextResponse } from "next/server";
import { z } from "zod";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

const degreeValues = [
  "B.C.Sc",
  "B.C.Tech",
  "M.C.Sc",
  "M.C.Tech",
  "D.C.Sc",
  "M.I.Sc",
  "Ph.D",
  "",
] as const;

const ExperienceSchema = z.object({
  company: z.string().optional(),
  position: z.string().optional(),
  employmentType: z.string().optional(),
  location: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().optional(),
  salary: z.string().optional(),
  website: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  isCurrent: z.boolean().optional(),
  description: z.string().optional(),
});

const ContactInfoSchema = z.object({
  phone: z.string().optional(),
  email: z.string().optional(),
  address: z.string().optional(),
  company: z.string().optional(),
  position: z.string().optional(),
});

const SocialLinksSchema = z.object({
  facebook: z.string().optional(),
  telegram: z.string().optional(),
  instagram: z.string().optional(),
  youtube: z.string().optional(),
  linkedin: z.string().optional(),
  github: z.string().optional(),
  tiktok: z.string().optional(),
  viber: z.string().optional(),
  line: z.string().optional(),
  x: z.string().optional(),
  whatsapp: z.string().optional(),
});

const ProfileSchema = z.object({
  name: z.string().min(2).optional(),
  image: z.string().optional(),
  bio: z.string().optional(),
  graduatedYear: z.number().optional().nullable(),
  department: z.enum(degreeValues).optional(),

  contactInfo: ContactInfoSchema.optional(),
  experiences: z.array(ExperienceSchema).optional(),
  socialLinks: SocialLinksSchema.optional(),

  isProfilePublic: z.boolean().optional(),
  profileVisibility: z.enum(["public"]).optional(),

  languagePreference: z.enum(["en", "mm"]).optional(),
  themePreference: z.enum(["light", "dark"]).optional(),
});

function removeBase64Image(image?: string) {
  if (!image) return "";
  if (image.startsWith("data:")) return "";
  return image;
}

function cleanUsername(value?: string) {
  return (value || "")
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/^www\./i, "")
    .replace(/^facebook\.com\//i, "")
    .replace(/^t\.me\//i, "")
    .replace(/^instagram\.com\//i, "")
    .replace(/^youtube\.com\/@?/i, "")
    .replace(/^linkedin\.com\/in\//i, "")
    .replace(/^github\.com\//i, "")
    .replace(/^tiktok\.com\/@?/i, "")
    .replace(/^x\.com\//i, "")
    .replace(/^twitter\.com\//i, "")
    .replace(/^wa\.me\//i, "")
    .replace(/^line\.me\/R\/ti\/p\/@?/i, "")
    .replace(/^@/, "")
    .replace(/\/$/, "");
}

function cleanContactInfo(contactInfo?: z.infer<typeof ContactInfoSchema>) {
  return {
    phone: contactInfo?.phone?.trim() || "",
    email: contactInfo?.email?.trim() || "",
    address: contactInfo?.address?.trim() || "",
    company: contactInfo?.company?.trim() || "",
    position: contactInfo?.position?.trim() || "",
  };
}

function cleanSocialLinks(socialLinks?: z.infer<typeof SocialLinksSchema>) {
  return {
    facebook: cleanUsername(socialLinks?.facebook),
    telegram: cleanUsername(socialLinks?.telegram),
    instagram: cleanUsername(socialLinks?.instagram),
    youtube: cleanUsername(socialLinks?.youtube),
    linkedin: cleanUsername(socialLinks?.linkedin),
    github: cleanUsername(socialLinks?.github),
    tiktok: cleanUsername(socialLinks?.tiktok),
    viber: cleanUsername(socialLinks?.viber),
    line: cleanUsername(socialLinks?.line),
    x: cleanUsername(socialLinks?.x),
    whatsapp: cleanUsername(socialLinks?.whatsapp),
  };
}

function cleanExperiences(experiences?: z.infer<typeof ExperienceSchema>[]) {
  if (!Array.isArray(experiences)) return [];

  return experiences
    .map((item) => ({
      company: item.company?.trim() || "",
      position: item.position?.trim() || "",
      employmentType: item.employmentType?.trim() || "",
      location: item.location?.trim() || "",
      phone: item.phone?.trim() || "",
      email: item.email?.trim() || "",
      salary: item.salary?.trim() || "",
      website: item.website?.trim() || "",
      startDate: item.startDate || "",
      endDate: item.isCurrent ? "" : item.endDate || "",
      isCurrent: Boolean(item.isCurrent),
      description: item.description?.trim() || "",
    }))
    .filter(
      (item) =>
        item.company ||
        item.position ||
        item.employmentType ||
        item.location ||
        item.phone ||
        item.email ||
        item.salary ||
        item.website ||
        item.startDate ||
        item.endDate ||
        item.description
    );
}

function cleanProfileResponse(userObject: any) {
  const {
    password,
    batch,
    personalContact,
    professionalContact,
    skills,
    projects,
    ...safeUser
  } = userObject;

  return {
    ...safeUser,

    _id: String(userObject._id),

    name: userObject.name || "",
    email: userObject.email || "",
    image: userObject.image || "",
    bio: userObject.bio || "",
    graduatedYear: userObject.graduatedYear || null,
    department: userObject.department || "",

    contactInfo: cleanContactInfo(userObject.contactInfo),

    experiences: Array.isArray(userObject.experiences)
      ? userObject.experiences.map((item: any) => ({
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

    socialLinks: cleanSocialLinks(userObject.socialLinks),

    isProfilePublic: true,
    profileVisibility: "public",
  };
}

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const user = await User.findOne({
      email: session.user.email,
    }).select("-password");

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json(cleanProfileResponse(user.toObject()));
  } catch (error) {
    console.error("Get profile error:", error);

    return NextResponse.json(
      { error: "Failed to load profile" },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = ProfileSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid profile data",
        },
        { status: 400 }
      );
    }

    await connectDB();

    const data = parsed.data;
    const updateData: Record<string, any> = {};

    if (data.name !== undefined) updateData.name = data.name.trim();

    if (data.image !== undefined) {
      updateData.image = removeBase64Image(data.image);
    }

    if (data.bio !== undefined) updateData.bio = data.bio.trim();

    if (data.graduatedYear !== undefined) {
      updateData.graduatedYear = data.graduatedYear || null;
    }

    if (data.department !== undefined) {
      updateData.department = data.department || "";
    }

    if (data.contactInfo !== undefined) {
      updateData.contactInfo = cleanContactInfo(data.contactInfo);
    }

    if (data.experiences !== undefined) {
      updateData.experiences = cleanExperiences(data.experiences);
    }

    if (data.socialLinks !== undefined) {
      updateData.socialLinks = cleanSocialLinks(data.socialLinks);
    }

    updateData.isProfilePublic = true;
    updateData.profileVisibility = "public";

    if (data.languagePreference !== undefined) {
      updateData.languagePreference = data.languagePreference;
    }

    if (data.themePreference !== undefined) {
      updateData.themePreference = data.themePreference;
    }

    const user = await User.findOneAndUpdate(
      { email: session.user.email },
      {
        $set: updateData,
        $unset: {
          batch: "",
          personalContact: "",
          professionalContact: "",
          skills: "",
          projects: "",
          "contactInfo.telegram": "",
          "contactInfo.viber": "",
          "socialLinks.twitter": "",
          "socialLinks.website": "",
        },
      },
      {
        new: true,
        runValidators: true,
      }
    ).select("-password");

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json(cleanProfileResponse(user.toObject()));
  } catch (error) {
    console.error("Update profile error:", error);

    return NextResponse.json(
      { error: "Failed to update profile" },
      { status: 500 }
    );
  }
}