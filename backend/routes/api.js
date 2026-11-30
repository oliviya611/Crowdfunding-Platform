
import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import {
  User,
  Project,
  Contribution,
  Comment,
  ProjectUpdate,
  Notification,
  Feedback,
  MLAnalysis
} from "../models/index.js";

const router = express.Router();

// ==========================================
// COMMON HELPERS
// ==========================================

const safeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  academicDetails: user.academicDetails || "",
  interests: user.interests || [],
  profileImage: user.profileImage || ""
});

const tokenFor = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
};

const notify = async (recipient, title, message, link = "") => {
  if (!recipient) return;

  await Notification.create({
    recipient,
    title,
    message,
    link
  });
};

const validId = (id) => mongoose.Types.ObjectId.isValid(id);

// ==========================================
// AUTHENTICATION MIDDLEWARE
// ==========================================

const protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization;

    if (!header || !header.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Authentication required."
      });
    }

    const token = header.split(" ")[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        message: "User account not found."
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token."
    });
  }
};

const allow = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        message: "You are not authorized to perform this action."
      });
    }

    next();
  };
};

// ==========================================
// HEALTH CHECK
// ==========================================

router.get("/health", (req, res) => {
  res.json({
    success: true,
    message: "Student Crowdfunding API is running."
  });
});

// ==========================================
// AUTHENTICATION ROUTES
// ==========================================

router.post("/auth/register", async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role,
      academicDetails,
      interests
    } = req.body;

    if (!name || !email || !password ||
        !["creator", "contributor"].includes(role)) {
      return res.status(400).json({
        message: "Name, email, password and a valid role are required."
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters."
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered."
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      role,
      academicDetails: academicDetails || "",
      interests: Array.isArray(interests) ? interests : []
    });

    res.status(201).json({
      token: tokenFor(user),
      user: safeUser(user)
    });
  } catch (error) {
    res.status(500).json({
      message: "Registration failed.",
      error: error.message
    });
  }
});

router.post("/auth/login", async (req, res) => {
  try {
    const email = (req.body.email || "").toLowerCase().trim();
    const password = req.body.password || "";

    const user = await User.findOne({ email }).select("+password");

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        message: "Invalid email or password."
      });
    }

    res.json({
      token: tokenFor(user),
      user: safeUser(user)
    });
  } catch (error) {
    res.status(500).json({
      message: "Login failed.",
      error: error.message
    });
  }
});

router.get("/auth/me", protect, (req, res) => {
  res.json({
    user: safeUser(req.user)
  });
});

// ==========================================
// USER PROFILE
// ==========================================

router.put("/profile", protect, async (req, res) => {
  try {
    const {
      name,
      academicDetails,
      interests,
      profileImage
    } = req.body;

    const updates = {};

    if (name !== undefined) updates.name = name;
    if (academicDetails !== undefined) {
      updates.academicDetails = academicDetails;
    }
    if (interests !== undefined && Array.isArray(interests)) {
      updates.interests = interests;
    }
    if (profileImage !== undefined) {
      updates.profileImage = profileImage;
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    res.json({
      message: "Profile updated successfully.",
      user: safeUser(user)
    });
  } catch (error) {
    res.status(500).json({
      message: "Profile update failed.",
      error: error.message
    });
  }
});

// ==========================================
// PROJECT ROUTES
// ==========================================

// Explore approved projects
router.get("/projects", async (req, res) => {
  try {
    const { q, category, creator } = req.query;

    const filter = {
      status: { $in: ["approved", "active"] }
    };

    if (category) filter.category = category;

    if (creator && validId(creator)) {
      filter.creator = creator;
    }

    if (q) {
      filter.$or = [
        { title: { $regex: q, $options: "i" } },
        { description: { $regex: q, $options: "i" } },
        { category: { $regex: q, $options: "i" } }
      ];
    }

    const projects = await Project.find(filter)
      .populate("creator", "name email profileImage")
      .sort({ createdAt: -1 });

    res.json({ projects });
  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch projects.",
      error: error.message
    });
  }
});

// Creator's own projects
router.get(
  "/projects/mine",
  protect,
  allow("creator"),
  async (req, res) => {
    try {
      const projects = await Project.find({
        creator: req.user._id
      }).sort({ createdAt: -1 });

      res.json({ projects });
    } catch (error) {
      res.status(500).json({
        message: "Unable to fetch your projects."
      });
    }
  }
);

// All projects for admin
router.get(
  "/projects/admin/all",
  protect,
  allow("admin"),
  async (req, res) => {
    try {
      const projects = await Project.find()
        .populate("creator", "name email")
        .sort({ createdAt: -1 });

      res.json({ projects });
    } catch (error) {
      res.status(500).json({
        message: "Unable to fetch admin projects."
      });
    }
  }
);

// Create project
router.post(
  "/projects",
  protect,
  allow("creator"),
  async (req, res) => {
    try {
      const {
        title,
        description,
        category,
        academicDomain,
        images,
        fundingGoal,
        fundingPurpose,
        deadline
      } = req.body;

      if (!title || !description || !category ||
          !fundingGoal || !deadline) {
        return res.status(400).json({
          message: "Please provide all required project details."
        });
      }

      if (Number(fundingGoal) < 1 ||
          isNaN(Number(fundingGoal))) {
        return res.status(400).json({
          message: "Funding goal must be a valid positive amount."
        });
      }

      if (new Date(deadline) <= new Date()) {
        return res.status(400).json({
          message: "Deadline must be in the future."
        });
      }

      const project = await Project.create({
        creator: req.user._id,
        title,
        description,
        category,
        academicDomain: academicDomain || "",
        images: Array.isArray(images) ? images : [],
        fundingGoal: Number(fundingGoal),
        fundingPurpose: fundingPurpose || "",
        deadline,
        status: "pending"
      });
      // Notify all administrators about the new project
const admins = await User.find({ role: "admin" }).select("_id");

await Promise.all(
  admins.map((admin) =>
    notify(
      admin._id,
      "New project submitted for review",
      ` ${req.user.name} submitted "${project.title}" for admin approval.`,
      "/admin/projects"
    )
  )
);

      res.status(201).json({
        message: "Project submitted for admin approval.",
        project
      });
    } catch (error) {
      res.status(500).json({
        message: "Project creation failed.",
        error: error.message
      });
    }
  }
);

// Get individual project
router.get("/projects/:id", async (req, res) => {
  try {
    if (!validId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid project ID."
      });
    }

    const project = await Project.findById(req.params.id)
      .populate("creator", "name email profileImage");

    if (!project) {
      return res.status(404).json({
        message: "Project not found."
      });
    }

    res.json({ project });
  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch project."
    });
  }
});

// Update own project
router.put(
  "/projects/:id",
  protect,
  allow("creator"),
  async (req, res) => {
    try {
      if (!validId(req.params.id)) {
        return res.status(400).json({
          message: "Invalid project ID."
        });
      }

      const project = await Project.findById(req.params.id);

      if (!project) {
        return res.status(404).json({
          message: "Project not found."
        });
      }

      if (project.creator.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          message: "You can only edit your own projects."
        });
      }

      const allowedFields = [
        "title",
        "description",
        "category",
        "academicDomain",
        "images",
        "fundingGoal",
        "fundingPurpose",
        "deadline"
      ];

      allowedFields.forEach((field) => {
        if (req.body[field] !== undefined) {
          project[field] = req.body[field];
        }
      });

      // Resubmitted edits require admin review.
      project.status = "pending";

      await project.save();

      res.json({
        message: "Project updated and submitted for review.",
        project
      });
    } catch (error) {
      res.status(500).json({
        message: "Project update failed.",
        error: error.message
      });
    }
  }
);

// Admin approval or rejection
router.patch(
  "/projects/:id/review",
  protect,
  allow("admin"),
  async (req, res) => {
    try {
      const { status, rejectionReason } = req.body;

      if (!["approved", "rejected"].includes(status)) {
        return res.status(400).json({
          message: "Status must be approved or rejected."
        });
      }

      const project = await Project.findById(req.params.id);

      if (!project) {
        return res.status(404).json({
          message: "Project not found."
        });
      }

      project.status = status;
      project.rejectionReason =
        status === "rejected" ? (rejectionReason || "") : "";

      if (status === "approved") {
        project.approvedAt = new Date();
      }

      await project.save();

      await notify(
        project.creator,
        status === "approved" ? "Project approved" : "Project rejected",
        status === "approved"
          ? `Your project "${project.title}" has been approved.`
          : `Your project "${project.title}" was rejected. ${project.rejectionReason}`,
        `/projects/${project._id}`
      );

      res.json({
        message: `Project ${status} successfully.`,
        project
      });
    } catch (error) {
      res.status(500).json({
        message: "Project review failed.",
        error: error.message
      });
    }
  }
);

// ==========================================
// PROJECT COMMENTS
// ==========================================

router.get("/projects/:id/comments", async (req, res) => {
  try {
    const comments = await Comment.find({
      project: req.params.id
    })
      .populate("sender", "name profileImage role")
      .sort({ createdAt: 1 });

    res.json({ comments });
  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch comments."
    });
  }
});

router.post(
  "/projects/:id/comments",
  protect,
  async (req, res) => {
    try {
      const { message, parent } = req.body;

      if (!message || !message.trim()) {
        return res.status(400).json({
          message: "Comment cannot be empty."
        });
      }

      const project = await Project.findById(req.params.id);

      if (!project) {
        return res.status(404).json({
          message: "Project not found."
        });
      }

      const comment = await Comment.create({
        project: project._id,
        sender: req.user._id,
        message: message.trim(),
        parent: parent || null
      });

      await comment.populate("sender", "name profileImage role");

      res.status(201).json({
        message: "Comment added successfully.",
        comment
      });
    } catch (error) {
      res.status(500).json({
        message: "Unable to add comment.",
        error: error.message
      });
    }
  }
);

// ==========================================
// PROJECT UPDATES
// ==========================================

router.get("/projects/:id/updates", async (req, res) => {
  try {
    const updates = await ProjectUpdate.find({
      project: req.params.id
    })
      .populate("creator", "name profileImage")
      .sort({ createdAt: -1 });

    res.json({ updates });
  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch project updates."
    });
  }
});

router.post(
  "/projects/:id/updates",
  protect,
  allow("creator"),
  async (req, res) => {
    try {
      const { title, message, images } = req.body;

      const project = await Project.findById(req.params.id);

      if (!project) {
        return res.status(404).json({
          message: "Project not found."
        });
      }

      if (project.creator.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          message: "You can only update your own projects."
        });
      }

      if (!title || !message) {
        return res.status(400).json({
          message: "Title and message are required."
        });
      }

      const update = await ProjectUpdate.create({
        project: project._id,
        creator: req.user._id,
        title,
        message,
        images: Array.isArray(images) ? images : []
      });

      res.status(201).json({
        message: "Project update posted.",
        update
      });
    } catch (error) {
      res.status(500).json({
        message: "Unable to post project update.",
        error: error.message
      });
    }
  }
);

// ==========================================
// CONTRIBUTIONS
// ==========================================

router.post(
  "/projects/:id/contributions",
  protect,
  allow("contributor"),
  async (req, res) => {
    try {
      const amount = Number(req.body.amount);

      if (!Number.isFinite(amount) || amount < 1) {
        return res.status(400).json({
          message: "Enter a valid contribution amount."
        });
      }

      const project = await Project.findById(req.params.id);

      if (!project) {
        return res.status(404).json({
          message: "Project not found."
        });
      }

      if (!["approved", "active"].includes(project.status)) {
        return res.status(400).json({
          message: "This project is not accepting contributions."
        });
      }

      if (project.creator.toString() === req.user._id.toString()) {
        return res.status(400).json({
          message: "You cannot contribute to your own project."
        });
      }

      if (new Date(project.deadline) < new Date()) {
        return res.status(400).json({
          message: "The project deadline has passed."
        });
      }

      // Development demo contribution only.
      // This does not process a real payment.
      const contribution = await Contribution.create({
        project: project._id,
        contributor: req.user._id,
        amount,
        status: "successful",
        paymentMode: "development-demo"
      });

      project.totalRaised += amount;
      project.contributorCount += 1;

      if (project.totalRaised >= project.fundingGoal) {
        project.status = "completed";
      } else {
        project.status = "active";
      }

      await project.save();

      await notify(
        project.creator,
        "New contribution received",
        `${req.user.name} contributed ${amount} to "${project.title}".`,
        `/projects/${project._id}`
      );

      res.status(201).json({
        message: "Contribution recorded successfully.",
        contribution,
        project
      });
    } catch (error) {
      res.status(500).json({
        message: "Contribution failed.",
        error: error.message
      });
    }
  }
);


// ==========================================
// ANONYMOUS QR DEMO CONTRIBUTION
// No login or registration required
// ==========================================

router.post(
  "/projects/:id/guest-contributions",
  async (req, res) => {
    try {
      const amount = Number(req.body.amount);

      if (!Number.isFinite(amount) || amount < 1) {
        return res.status(400).json({
          message: "Enter a valid contribution amount."
        });
      }

      const project = await Project.findById(req.params.id);

      if (!project) {
        return res.status(404).json({
          message: "Project not found."
        });
      }

      if (!["approved", "active"].includes(project.status)) {
        return res.status(400).json({
          message: "This project is not accepting contributions."
        });
      }

      if (new Date(project.deadline) < new Date()) {
        return res.status(400).json({
          message: "The project deadline has passed."
        });
      }

      // Save contribution without a registered user
      const contribution = await Contribution.create({
        project: project._id,
        contributor: null,
        amount,
        status: "successful",
        paymentMode: "anonymous-demo"
      });

      // Update project funding details
      project.totalRaised += amount;
      project.contributorCount += 1;

      if (project.totalRaised >= project.fundingGoal) {
        project.status = "completed";
      } else {
        project.status = "active";
      }

      await project.save();

      // Notify creator without revealing contributor identity
      await notify(
        project.creator,
        "New anonymous contribution received",
        `An anonymous contributor contributed ₹${amount} to "${project.title}".`,
        `/projects/${project._id}`
      );

      res.status(201).json({
        message: "Anonymous contribution recorded successfully.",
        contribution,
        project
      });

    } catch (error) {
      res.status(500).json({
        message: "Anonymous contribution failed.",
        error: error.message
      });
    }
  }
);


// My contributions
router.get(
  "/contributions/mine",
  protect,
  allow("contributor"),
  async (req, res) => {
    try {
      const contributions = await Contribution.find({
        contributor: req.user._id
      })
        .populate("project", "title status totalRaised fundingGoal images")
        .sort({ createdAt: -1 });

      res.json({ contributions });
    } catch (error) {
      res.status(500).json({
        message: "Unable to fetch your contributions."
      });
    }
  }
);

// Contributions received by creator
router.get(
  "/contributions/received",
  protect,
  allow("creator"),
  async (req, res) => {
    try {
      const projects = await Project.find({
        creator: req.user._id
      }).select("_id");

      const projectIds = projects.map((p) => p._id);

      const contributions = await Contribution.find({
        project: { $in: projectIds },
        status: "successful"
      })
        .populate("project", "title")
        .populate("contributor", "name email")
        .sort({ createdAt: -1 });

      res.json({ contributions });
    } catch (error) {
      res.status(500).json({
        message: "Unable to fetch received contributions."
      });
    }
  }
);

// ==========================================
// FEEDBACK
// ==========================================

router.post(
  "/projects/:id/feedback",
  protect,
  allow("contributor"),
  async (req, res) => {
    try {
      const { rating, message } = req.body;

      const project = await Project.findById(req.params.id);

      if (!project) {
        return res.status(404).json({
          message: "Project not found."
        });
      }

      const hasContributed = await Contribution.exists({
        project: project._id,
        contributor: req.user._id,
        status: "successful"
      });

      if (!hasContributed) {
        return res.status(403).json({
          message: "You must contribute before submitting feedback."
        });
      }

      const feedback = await Feedback.create({
        project: project._id,
        contributor: req.user._id,
        creator: project.creator,
        rating: Number(rating),
        message
      });

      await notify(
        project.creator,
        "New project feedback",
        `You received feedback for "${project.title}".`,
        `/projects/${project._id}`
      );

      res.status(201).json({
        message: "Feedback submitted successfully.",
        feedback
      });
    } catch (error) {
      if (error.code === 11000) {
        return res.status(409).json({
          message: "You have already submitted feedback for this project."
        });
      }

      res.status(500).json({
        message: "Unable to submit feedback.",
        error: error.message
      });
    }
  }
);

router.get("/feedback/mine", protect, async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === "contributor") {
      filter.contributor = req.user._id;
    } else if (req.user.role === "creator") {
      filter.creator = req.user._id;
    } else if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Not authorized."
      });
    }

    const feedback = await Feedback.find(filter)
      .populate("project", "title")
      .populate("contributor", "name email")
      .populate("creator", "name email")
      .sort({ createdAt: -1 });

    res.json({ feedback });
  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch feedback."
    });
  }
});

// Creator responds to feedback
router.post(
  "/feedback/:id/respond",
  protect,
  allow("creator"),
  async (req, res) => {
    try {
      const { response } = req.body;

      if (!response || !response.trim()) {
        return res.status(400).json({
          message: "Response cannot be empty."
        });
      }

      const feedback = await Feedback.findById(req.params.id);

      if (!feedback) {
        return res.status(404).json({
          message: "Feedback not found."
        });
      }

      if (feedback.creator.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          message: "You can only respond to feedback on your projects."
        });
      }

      feedback.response = response.trim();
      feedback.respondedAt = new Date();

      await feedback.save();

      res.json({
        message: "Response submitted successfully.",
        feedback
      });
    } catch (error) {
      res.status(500).json({
        message: "Unable to respond to feedback."
      });
    }
  }
);

// ==========================================
// NOTIFICATIONS
// ==========================================

router.get("/notifications", protect, async (req, res) => {
  try {
    const notifications = await Notification.find({
      recipient: req.user._id
    }).sort({ createdAt: -1 });

    res.json({ notifications });
  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch notifications."
    });
  }
});

router.patch(
  "/notifications/:id/read",
  protect,
  async (req, res) => {
    try {
      const notification = await Notification.findOneAndUpdate(
        {
          _id: req.params.id,
          recipient: req.user._id
        },
        { read: true },
        { new: true }
      );

      if (!notification) {
        return res.status(404).json({
          message: "Notification not found."
        });
      }

      res.json({
        message: "Notification marked as read.",
        notification
      });
    } catch (error) {
      res.status(500).json({
        message: "Unable to update notification."
      });
    }
  }
);

// ==========================================
// MACHINE LEARNING RECOMMENDATIONS
// ==========================================


router.get(
  "/ml/recommendations",
  protect,
  allow("contributor"),
  async (req, res) => {
    try {
      const interests = req.user.interests || [];

      // Fetch approved and active projects from MongoDB
      const projects = await Project.find({
        status: { $in: ["approved", "active"] }
      })
        .populate("creator", "name")
        .sort({ createdAt: -1 })
        .limit(100);

      // Send project details and contributor interests to Python ML service
      const mlResponse = await fetch(
        `${process.env.ML_SERVICE_URL || "http://127.0.0.1:8000"}/recommend`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            interests,
            projects: projects.map((project) => ({
              id: project._id.toString(),
              title: project.title,
              description: project.description || "",
              category: project.category || ""
            }))
          })
        }
      );

      if (!mlResponse.ok) {
        throw new Error("ML service returned an error.");
      }

      const mlData = await mlResponse.json();

      // Match the returned project IDs with MongoDB project records
      const projectMap = new Map(
        projects.map((project) => [
          project._id.toString(),
          project
        ])
      );

      const recommendations = (mlData.recommendations || [])
  .filter((item) => Number(item.score) > 0)
  .map((item) => {
    const project = projectMap.get(item.id);

    if (!project) return null;

    return {
      ...project.toObject(),
      recommendationScore: item.score
    };
  })
  .filter(Boolean);

      res.json({
        recommendations,
        projects: recommendations,
        message: "ML-based project recommendations generated."
      });

    } catch (error) {
      console.error("ML recommendation error:", error.message);

      res.status(503).json({
        message: "Unable to generate recommendations. Please try again later."
      });
    }
  }
);

// ==========================================
// CREATOR ANALYTICS
// ==========================================


router.get(
  "/creator/analytics",
  protect,
  allow("creator"),
  async (req, res) => {
    try {
      const projects = await Project.find({
        creator: req.user._id
      });

      const projectIds = projects.map((p) => p._id);

      const contributions = await Contribution.find({
        project: { $in: projectIds },
        status: "successful"
      });

      // Calculate total amount raised
      const totalRaised = contributions.reduce(
        (sum, item) => sum + (Number(item.amount) || 0),
        0
      );

      // Calculate unique contributors
      // Calculate unique registered contributors
// Anonymous QR contributors are excluded from this count
const totalContributors = new Set(
  contributions
    .filter((item) => item.contributor)
    .map((item) => item.contributor.toString())
).size;
      // Calculate category-wise funding

const categoryMap = {};

projects.forEach((project) => {
  const category = project.category || "Uncategorized";

  if (!categoryMap[category]) {
    categoryMap[category] = {
      _id: category,
      raised: 0,
      goal: 0,
      count: 0
    };
  }

  // Count projects in this category
  categoryMap[category].count += 1;

  // Add the total funding goal of this project
  categoryMap[category].goal += Number(project.fundingGoal) || 0;

  // Find successful contributions for this project
  const projectContributions = contributions.filter(
    (item) =>
      item.project.toString() === project._id.toString()
  );

  // Calculate the amount raised by this project
  const projectRaised = projectContributions.reduce(
    (sum, item) => sum + (Number(item.amount) || 0),
    0
  );

  categoryMap[category].raised += projectRaised;
});

const byCategory = Object.values(categoryMap);


      res.json({
        totalProjects: projects.length,

        approvedProjects: projects.filter(
          (p) => ["approved", "active", "completed"].includes(p.status)
        ).length,

        pendingProjects: projects.filter(
          (p) => p.status === "pending"
        ).length,

        rejectedProjects: projects.filter(
          (p) => p.status === "rejected"
        ).length,

        totalRaised,
        totalContributors,
        byCategory,
        projects
      });

    } catch (error) {
      console.error("Creator analytics error:", error);

      res.status(500).json({
        message: "Unable to load creator analytics."
      });
    }
  }
);


// ==========================================
// ADMIN ANALYTICS
// ==========================================

router.get(
  "/admin/analytics",
  protect,
  allow("admin"),
  async (req, res) => {
    try {
      const [
        totalUsers,
        totalCreators,
        totalContributors,
        totalProjects,
        pendingProjects,
        approvedProjects,
        rejectedProjects,
        projects,
        contributions
      ] = await Promise.all([
        User.countDocuments(),
        User.countDocuments({ role: "creator" }),
        User.countDocuments({ role: "contributor" }),
        Project.countDocuments(),
        Project.countDocuments({ status: "pending" }),
        Project.countDocuments({
          status: { $in: ["approved", "active", "completed"] }
        }),
        Project.countDocuments({ status: "rejected" }),
        Project.find(),
        Contribution.find({ status: "successful" })
      ]);

      const totalRaised = contributions.reduce(
        (sum, item) => sum + (Number(item.amount) || 0),
        0
      );

      // Calculate funding and funding goals grouped by project category.
      const categoryMap = {};

      projects.forEach((project) => {
        const category = project.category || "Uncategorized";

        if (!categoryMap[category]) {
          categoryMap[category] = {
            _id: category,
            raised: 0,
            goal: 0,
            count: 0
          };
        }

        categoryMap[category].count += 1;
        categoryMap[category].goal += Number(project.fundingGoal) || 0;

        const projectRaised = contributions
          .filter(
            (item) =>
              item.project.toString() === project._id.toString()
          )
          .reduce(
            (sum, item) => sum + (Number(item.amount) || 0),
            0
          );

        categoryMap[category].raised += projectRaised;
      });

      const byCategory = Object.values(categoryMap);

      res.json({
        totalUsers,
        totalCreators,
        totalContributors,
        totalProjects,
        pendingProjects,
        approvedProjects,
        rejectedProjects,
        totalContributions: contributions.length,
        totalRaised,
        byCategory
      });
    } catch (error) {
      console.error("Admin analytics error:", error);
      res.status(500).json({
        message: "Unable to load admin analytics."
      });
    }
  }
);

// ==========================================
// ADMIN PROJECT RISK INFORMATION
// ==========================================

router.get(
  "/admin/ml-analysis",
  protect,
  allow("admin"),
  async (req, res) => {
    try {
      const analyses = await MLAnalysis.find()
        .populate("project", "title status fundingGoal totalRaised")
        .sort({ createdAt: -1 });

      res.json({ analyses });
    } catch (error) {
      res.status(500).json({
        message: "Unable to fetch ML analysis."
      });
    }
  }
);

export default router;
