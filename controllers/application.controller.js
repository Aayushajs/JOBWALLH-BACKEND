import { Application } from "../models/application.model.js";
import { Job } from "../models/job.model.js";
import { sendApplicationConfirmationMail, sendApplicationStatusMail } from "../utils/sendMailContent.js";

export const applyJob = async (req, res) => { // confirmation mail send krna hai
    try {
        const userId = req.id;
        const jobId = req.params.id;
        if (!jobId) {
            return res.status(400).json({
                message: "Job id is required.",
                success: false
            })
        };
        // check if the user has already applied for the job
        const existingApplication = await Application.findOne({ job: jobId, applicant: userId });

        if (existingApplication) {
            return res.status(400).json({
                message: "You have already applied for this jobs",
                success: false
            });
        }

        // check if the jobs exists (populate company for email content)
        const job = await Job.findById(jobId).populate('company');
        if (!job) {
            return res.status(404).json({
                message: "Job not found",
                success: false
            })
        }
        // create a new application
        const newApplication = await Application.create({
            job: jobId,
            applicant: userId,
        });

        job.applications.push(newApplication._id);
        await job.save();
        // try to send a confirmation email to the applicant (best-effort)
        sendApplicationConfirmationMail(userId, job)
            .catch(err => console.error("Email error:", err));

        return res.status(201).json({
            message: "Job applied successfully.",
            success: true,
            application: newApplication
        })
    } catch (error) {
        console.log(error);
    }
};
export const getAppliedJobs = async (req, res) => {
    try {
        const userId = req.id;
        const application = await Application.find({ applicant: userId }).sort({ createdAt: -1 }).populate({
            path: 'job',
            options: { sort: { createdAt: -1 } },
            populate: {
                path: 'company',
                options: { sort: { createdAt: -1 } },
            }
        });
        if (!application) {
            return res.status(404).json({
                message: "No Applications",
                success: false
            })
        };
        return res.status(200).json({
            application,
            success: true
        })
    } catch (error) {
        console.log(error);
    }
}
// admin dekhega kitna user ne apply kiya hai
export const getApplicants = async (req, res) => {
    try {
        const jobId = req.params.id;
        const job = await Job.findById(jobId).populate({
            path: 'applications',
            options: { sort: { createdAt: -1 } },
            populate: {
                path: 'applicant'
            }
        });
        if (!job) {
            return res.status(404).json({
                message: 'Job not found.',
                success: false
            })
        };
        return res.status(200).json({
            job,
            succees: true
        });
    } catch (error) {
        console.log(error);
    }
}

// mail notification krna hai only for reject / confirm or implement websockets
export const updateStatus = async (req, res) => {  
    try {
        const { status } = req.body;
        const applicationId = req.params.id;
        if (!status) {
            return res.status(400).json({
                message: 'status is required',
                success: false
            })
        };

        // find the application by applicantion id
        const application = await Application.findOne({ _id: applicationId });
        if (!application) {
            return res.status(404).json({
                message: "Application not found.",
                success: false
            })
        };

        // update the status
        application.status = status.toLowerCase();
        await application.save();

        // Populate application for socket event
        const populatedApplication = await Application.findById(applicationId)
            .populate('applicant')
            .populate({
                path: 'job',
                populate: { path: 'company' }
            });

        // send notification email for accepted / rejected statuses (best-effort)
        if (application.status === 'accepted' || application.status === 'rejected') {
            sendApplicationStatusMail(application._id)
                .catch(err => console.error('Email error:', err));
        }

        // 🔥 Real-time Socket.IO event - Send status update to specific user
        const io = req.app.get('io');
        if (io && populatedApplication.applicant) {
            const userId = populatedApplication.applicant._id.toString();
            io.to(`user_${userId}`).emit('applicationStatusUpdate', {
                application: populatedApplication,
                status: application.status,
                message: `Your application for ${populatedApplication.job?.title} has been ${application.status}`,
                timestamp: new Date()
            });
            console.log(`✅ Real-time status update sent to user ${userId}`);
        }

        return res.status(200).json({
            message: "Status updated successfully.",
            success: true
        });

    } catch (error) {
        console.log(error);
    }
}