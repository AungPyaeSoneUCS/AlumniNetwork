import { NextResponse } from "next/server";
import { z } from "zod";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

const ExperienceSchema = z.object({
  company: z.string().optional(),
  position: z.string().optional(),
  employmentType: z.string().optional(),
  location: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  isCurrent: z.boolean().optional(),
  description: z.string().optional(),
});

const ProjectSchema = z.object({
  title: z.string().optional(),
  description: z.string().optional(),
  link: z.string().optional(),
  github: z.string().optional(),
  technologies: z.array(z.string()).optional(),
});

const ProfileSchema = z.object({
  name: z.string().min(2).optional(),
  image: z.string().optional(),
  bio: z.string().optional(),
  graduatedYear: z.number().optional().nullable(),

  department: z
    .enum(["Computer Science", "Computer Technology", ""])
    .optional(),

  batch: z.string().optional(),

  personalContact: z
    .object({
      phone: z.string().optional(),
      email: z.string().optional(),
      address: z.string().optional(),
    })
    .optional(),

  professionalContact: z
    .object({
      company: z.string().optional(),
      position: z.string().optional(),
      email: z.string().optional(),
      phone: z.string().optional(),
    })
    .optional(),

  experiences: z.array(ExperienceSchema).optional(),
  skills: z.array(z.string()).optional(),
  projects: z.array(ProjectSchema).optional(),

  socialLinks: z
    .object({
      facebook: z.string().optional(),
      telegram: z.string().optional(),
      twitter: z.string().optional(),
      line: z.string().optional(),
      linkedin: z.string().optional(),
      github: z.string().optional(),
      website: z.string().optional(),
    })
    .optional(),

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

function cleanSocialLinks(socialLinks?: {
  facebook?: string;
  telegram?: string;
  twitter?: string;
  line?: string;
  linkedin?: string;
  github?: string;
  website?: string;
}) {
  return {
    facebook: socialLinks?.facebook || "",
    telegram: socialLinks?.telegram || "",
    twitter: socialLinks?.twitter || "",
    line: socialLinks?.line || "",
    linkedin: socialLinks?.linkedin || "",
    github: socialLinks?.github || "",
    website: socialLinks?.website || "",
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
        item.startDate ||
        item.endDate ||
        item.description
    );
}

function cleanSkills(skills?: string[]) {
  if (!Array.isArray(skills)) return [];

  return skills
    .map((skill) => skill.trim())
    .filter(Boolean);
}

function cleanProjects(projects?: z.infer<typeof ProjectSchema>[]) {
  if (!Array.isArray(projects)) return [];

  return projects
    .map((item) => ({
      title: item.title?.trim() || "",
      description: item.description?.trim() || "",
      link: item.link?.trim() || "",
      github: item.github?.trim() || "",
      technologies: cleanSkills(item.technologies),
    }))
    .filter(
      (item) =>
        item.title ||
        item.description ||
        item.link ||
        item.github ||
        item.technologies.length > 0
    );
}

function cleanProfileResponse(userObject: any) {
  return {
    ...userObject,

    batch: userObject.batch || "",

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
      ? userObject.experiences.map((item: any) => ({
          company: item.company || "",
          position: item.position || "",
          employmentType: item.employmentType || "",
          location: item.location || "",
          startDate: item.startDate || "",
          endDate: item.isCurrent ? "" : item.endDate || "",
          isCurrent: Boolean(item.isCurrent),
          description: item.description || "",
        }))
      : [],

    skills: Array.isArray(userObject.skills) ? userObject.skills : [],

    projects: Array.isArray(userObject.projects)
      ? userObject.projects.map((item: any) => ({
          title: item.title || "",
          description: item.description || "",
          link: item.link || "",
          github: item.github || "",
          technologies: Array.isArray(item.technologies)
            ? item.technologies
            : [],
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
      return NextResponse.json(
        {
          error: "Unauthorized",
        },
        {
          status: 401,
        }
      );
    }

    await connectDB();

    const user = await User.findOne({
      email: session.user.email,
    }).select("-password");

    if (!user) {
      return NextResponse.json(
        {
          error: "User not found",
        },
        {
          status: 404,
        }
      );
    }

    return NextResponse.json(cleanProfileResponse(user.toObject()));
  } catch (error) {
    console.error("Get profile error:", error);

    return NextResponse.json(
      {
        error: "Failed to load profile",
      },
      {
        status: 500,
      }
    );
  }
}

export async function PUT(req: Request) {
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return NextResponse.json(
        {
          error: "Unauthorized",
        },
        {
          status: 401,
        }
      );
    }

    const body = await req.json();
    const parsed = ProfileSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid profile data",
        },
        {
          status: 400,
        }
      );
    }

    await connectDB();

    const data = parsed.data;
    const updateData: Record<string, any> = {};

    if (data.name !== undefined) updateData.name = data.name;
    if (data.image !== undefined) updateData.image = removeBase64Image(data.image);
    if (data.bio !== undefined) updateData.bio = data.bio;
    if (data.graduatedYear !== undefined) {
      updateData.graduatedYear = data.graduatedYear || null;
    }
    if (data.department !== undefined) updateData.department = data.department || "";
    if (data.batch !== undefined) updateData.batch = data.batch || "";

    if (data.personalContact !== undefined) {
      updateData.personalContact = {
        phone: data.personalContact.phone || "",
        email: data.personalContact.email || "",
        address: data.personalContact.address || "",
      };
    }

    if (data.professionalContact !== undefined) {
      updateData.professionalContact = {
        company: data.professionalContact.company || "",
        position: data.professionalContact.position || "",
        email: data.professionalContact.email || "",
        phone: data.professionalContact.phone || "",
      };
    }

    if (data.experiences !== undefined) {
      updateData.experiences = cleanExperiences(data.experiences);
    }

    if (data.skills !== undefined) {
      updateData.skills = cleanSkills(data.skills);
    }

    if (data.projects !== undefined) {
      updateData.projects = cleanProjects(data.projects);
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
      {
        email: session.user.email,
      },
      {
        $set: updateData,
      },
      {
        new: true,
        runValidators: true,
      }
    ).select("-password");

    if (!user) {
      return NextResponse.json(
        {
          error: "User not found",
        },
        {
          status: 404,
        }
      );
    }

    return NextResponse.json(cleanProfileResponse(user.toObject()));
  } catch (error) {
    console.error("Update profile error:", error);

    return NextResponse.json(
      {
        error: "Failed to update profile",
      },
      {
        status: 500,
      }
    );
  }
}