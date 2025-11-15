import { Job } from "../models/job.model.js";
import { User } from "../models/user.model.js";
import { sendNewJobNotification } from "../utils/sendMailContent.js";

// admin post krega job
// 1. mail to registered users   2. premium job post ke liye extra charge using payment gateway
export const postJob = async (req, res) => {
    try {
        const { title, description, requirements, salary, location, jobType, experience, position, companyId, isPremium } = req.body;
        const userId = req.id;

        if (!title || !description || !requirements || !salary || !location || !jobType || !experience || !position || !companyId) {
            return res.status(400).json({
                message: "Somethin is missing.",
                success: false
            })
        };
        const job = await Job.create({
            title,
            description,
            requirements: requirements.split(","),
            salary: Number(salary),
            location,
            jobType,
            experienceLevel: experience,
            position,
            company: companyId,
            created_by: userId,
            isPremium: isPremium || false
        });
        // populate company for email content
        const createdJob = await Job.findById(job._id).populate('company');

        // Send job notifications based on job type (best effort)
        // Premium jobs -> only to premium users, Normal jobs -> all students
        sendNewJobNotification(createdJob)
            .catch((err) => console.error("Notification error:", err));

        // 🔥 Real-time Socket.IO event - Broadcast new job to all students
        const io = req.app.get('io');
        if (io) {
            io.to('jobs_room').emit('newJob', {
                job: createdJob,
                message: `New ${isPremium ? 'premium' : ''} job posted: ${title}`,
                timestamp: new Date()
            });
            console.log('✅ Real-time job notification sent via Socket.IO');
        }

        return res.status(201).json({
            message: `New ${isPremium ? 'premium' : 'normal'} job created successfully.`,
            job: createdJob,
            success: true
        });
    } catch (error) {
        console.log(error);
    }
}
// student k liye - show all jobs (normal + premium)
export const getAllJobs = async (req, res) => {
    try {
        const keyword = req.query.keyword || "";
        
        // Build base query for keyword search
        const query = {
            $or: [
                { title: { $regex: keyword, $options: "i" } },
                { description: { $regex: keyword, $options: "i" } },
            ]
        };

        // Show all jobs (both normal and premium) to everyone
        const jobs = await Job.find(query).populate({
            path: "company"
        }).sort({ createdAt: -1 });

        if (!jobs || jobs.length === 0) {
            return res.status(404).json({
                message: "Jobs not found.",
                success: false
            })
        };
        return res.status(200).json({
            jobs,
            success: true
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Internal server error",
            success: false
        })
    }
}
// student
export const getJobById = async (req, res) => {
    try {
        const jobId = req.params.id;
        const job = await Job.findById(jobId).populate({
            path: "applications"
        });
        if (!job) {
            return res.status(404).json({
                message: "Jobs not found.",
                success: false
            })
        };
        return res.status(200).json({ job, success: true });
    } catch (error) {
        console.log(error);
    }
}
// admin kitne job create kra hai abhi tk
export const getAdminJobs = async (req, res) => {
    try {
        const adminId = req.id;
        const jobs = await Job.find({ created_by: adminId }).populate({
            path: 'company',
            createdAt: -1
        });
        if (!jobs) {
            return res.status(404).json({
                message: "Jobs not found.",
                success: false
            })
        };
        return res.status(200).json({
            jobs,
            success: true
        })
    } catch (error) {
        console.log(error);
    }
}
//delete job 
export const deleteJob = async (req, res) => {
    try {
        const jobId = req.params.id;
        const job = await Job.findByIdAndDelete(jobId);
        if (!job) {
            return res.status(404).json({
                message: "Jobs not found.",
                success: false
            })
        };
        return res.status(200).json({
            message: "Job deleted successfully.",
            success: true
        })
    } catch (error) {
        console.log(error);
    }
}
