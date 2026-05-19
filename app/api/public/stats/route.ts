// file: app/api/public/stats/route.ts

import { NextResponse } from "next/server";

import { connectDB } from "@/lib/mongodb";

import User from "@/models/User";
import FriendRequest from "@/models/FriendRequest";

export async function GET() {
  try {
    await connectDB();

    const [
      totalAlumni,
      connectedAlumni,
      computerScience,
      computerTechnology,
      graduatedYears,
      latestMembers,
    ] = await Promise.all([
      User.countDocuments(),

      FriendRequest.countDocuments({
        status: "accepted",
      }),

      User.countDocuments({
        department: "Computer Science",
      }),

      User.countDocuments({
        department: "Computer Technology",
      }),

      User.distinct("graduatedYear", {
        graduatedYear: {
          $ne: null,
        },
      }),

      User.find({})
        .sort({ createdAt: -1 })
        .limit(5)
        .select("name image department graduatedYear createdAt")
        .lean(),
    ]);

    return NextResponse.json({
      success: true,

      stats: {
        totalAlumni,
        connectedAlumni,

        majors: {
          computerScience,
          computerTechnology,
        },

        graduatedYears: graduatedYears.filter(Boolean).length,
      },

      latestMembers,
    });
  } catch (error) {
    console.error("Public stats error:", error);

    return NextResponse.json(
      {
        success: false,

        stats: {
          totalAlumni: 0,
          connectedAlumni: 0,

          majors: {
            computerScience: 0,
            computerTechnology: 0,
          },

          graduatedYears: 0,
        },

        latestMembers: [],
      },
      { status: 500 }
    );
  }
}