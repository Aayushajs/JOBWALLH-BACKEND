import {User} from "../models/user.model.js";
import { Application } from "../models/application.model.js";
import { sendMail } from "./mailer.js";

// Generate 5 digit random application ID
const generateRandomId = () => Math.floor(10000 + Math.random() * 90000);

export const sendApplicationConfirmationMail = async (userId, job) => {
    try {
        const user = await User.findById(userId);
        if (!user || !user.email) return;

        const randomId = generateRandomId();
        const companyName = job.company?.name || "the hiring company";

        const subject = `Application received for ${job.title}`;

        const text = `Hi ${user.fullname || ''},\n\n` +
            `You have successfully applied for the role of "${job.title}" at ${companyName}.\n\n` +
            `Application ID: #${randomId}\n` +
            `Posted On: ${job.createdAt ? job.createdAt.toDateString() : ''}\n\n` +
            `What's next:\n` +
            `- The employer will review your application and contact you if you are shortlisted.\n` +
            `- You can view your applied jobs in your dashboard.\n\n` +
            `If you have any questions, reply to this email or visit our support page.\n\n` +
            `Best of luck,\nJob Portal Team`;

        const html = `
            <p>Hi ${user.fullname || ''},</p>
            <p>You have <strong>successfully applied</strong> for the role of <em>"${job.title}"</em> at <strong>${companyName}</strong>.</p>
            <p><strong>Application ID:</strong> #${randomId}<br/>
            ${job.createdAt ? `<strong>Posted On:</strong> ${job.createdAt.toDateString()}<br/>` : ''}
            </p>
            <p><strong>What's next:</strong></p>
            <ul>
                <li>The employer will review your application and contact you if you are shortlisted.</li>
                <li>You can view your applied jobs in your dashboard.</li>
            </ul>
            <p>If you have any questions, reply to this email or visit our support page.</p>
            <p>Best of luck,<br/>Job Portal Team</p>
        `;

        await sendMail(user.email, subject, text, html);

    } catch (err) {
        console.error("Failed to send application confirmation email:", err);
        throw err;
    }
};


export const sendNewJobNotification = async (createdJob) => {
    try {
        // Determine recipients based on job type
        let recipients;
        
        if (createdJob.isPremium) {
            // Premium job - notify only users with active premium access
            recipients = await User.find({ 
                role: "student",
                hasPremiumAccess: true,
                premiumExpiryDate: { $gt: new Date() }
            }).select("email fullname");
        } else {
            // Normal job - notify all students
            recipients = await User.find({ role: "student" }).select("email fullname");
        }

        if (!recipients || recipients.length === 0) {
            console.log(`No eligible recipients for ${createdJob.isPremium ? 'premium' : 'normal'} job ${createdJob._id}`);
            return;
        }

        const companyName =
            createdJob.company?.name || "Hiring Company";

        // Subject for all emails with premium badge if applicable
        const subject = `${createdJob.isPremium ? '⭐ Premium Job: ' : 'New job posted: '}${createdJob.title} at ${companyName}`;

        // TEXT version
        const textTemplate = (fullname) =>
            `Hi ${fullname || ''},\n\n` +
            `${createdJob.isPremium ? 'A new PREMIUM job has been posted exclusively for premium members!\n\n' : 'A new job has been posted that might interest you:\n\n'}` +
            `Title: ${createdJob.title}\n` +
            `Company: ${companyName}\n` +
            `Location: ${createdJob.location || ''}\n` +
            `Salary: ${createdJob.salary || ''}\n` +
            `${createdJob.isPremium ? 'Type: Premium Job ⭐\n' : ''}` +
            `\nShort description:\n${createdJob.description || ''}\n\n` +
            `To view and apply, visit your dashboard or the job details page.\n\n` +
            `Best regards,\nJob Portal Team`;

        // HTML version
        const htmlTemplate = (fullname) =>
            `<p>Hi ${fullname || ''},</p>` +
            `${createdJob.isPremium ? '<p><strong>🌟 A new PREMIUM job has been posted exclusively for premium members!</strong></p>' : '<p>A new job has been posted that might interest you:</p>'}` +
            `<ul>` +
            `<li><strong>Title:</strong> ${createdJob.title}</li>` +
            `<li><strong>Company:</strong> ${companyName}</li>` +
            `<li><strong>Location:</strong> ${createdJob.location || ''}</li>` +
            `<li><strong>Salary:</strong> ${createdJob.salary || ''}</li>` +
            `${createdJob.isPremium ? '<li><strong>Type:</strong> <span style="color: gold;">⭐ Premium Job</span></li>' : ''}` +
            `</ul>` +
            `<p><strong>Short description:</strong><br/>${createdJob.description || ''}</p>` +
            `<p>To view and apply, visit your dashboard or the job details page.</p>` +
            `<p>Best regards,<br/>Job Portal Team</p>`;

        // Prepare all emails
        const sendPromises = recipients
            .filter((u) => u.email)
            .map((u) =>
                sendMail(
                    u.email,
                    subject,
                    textTemplate(u.fullname),
                    htmlTemplate(u.fullname)
                )
            );

        // send in parallel; DON'T break API if emails fail
        const results = await Promise.allSettled(sendPromises);

        const failed = results.filter((r) => r.status === "rejected");
        if (failed.length) {
            console.error(
                `${failed.length} emails failed to send for new job ${createdJob._id}`
            );
        }
        
        console.log(`Sent ${recipients.length - failed.length} notifications for ${createdJob.isPremium ? 'premium' : 'normal'} job: ${createdJob.title}`);
    } catch (err) {
        console.error("Error sending job notification emails:", err);
    }
};


export const sendApplicationStatusMail = async (applicationId) => {
    try {
        // populate job -> company and applicant
        const application = await Application.findById(applicationId).populate({
            path: 'job',
            populate: { path: 'company' }
        }).populate('applicant');

        if (!application) return;

        const user = application.applicant;
        if (!user || !user.email) return;

        const job = application.job;
        const companyName = job?.company?.name || 'the hiring company';
        const status = application.status;

        let subject = '';
        let text = '';
        let html = '';

        if (status === 'accepted') {
            subject = `Congratulations — your application for ${job?.title || 'the role'} was accepted`;
            text = `Hi ${user.fullname || ''},\n\n` +
                `Good news — your application for "${job?.title || ''}" at ${companyName} has been accepted.\n\n` +
                `The employer will contact you soon with next steps. Meanwhile, please ensure your contact details are up to date in your profile.\n\n` +
                `Best regards,\nJob Portal Team`;

            html = `<p>Hi ${user.fullname || ''},</p>` +
                `<p><strong>Good news</strong> — your application for <em>"${job?.title || ''}"</em> at <strong>${companyName}</strong> has been <strong>accepted</strong>.</p>` +
                `<p>The employer will contact you soon with next steps. Meanwhile, please ensure your contact details are up to date in your profile.</p>` +
                `<p>Best regards,<br/>Job Portal Team</p>`;

        } else if (status === 'rejected') {
            subject = `Update on your application for ${job?.title || 'the role'}`;
            text = `Hi ${user.fullname || ''},\n\n` +
                `Thank you for applying for "${job?.title || ''}" at ${companyName}. We regret to inform you that your application was not selected for further consideration.\n\n` +
                `Don't be discouraged — keep an eye on our job listings for other opportunities that match your profile.\n\n` +
                `Best regards,\nJob Portal Team`;

            html = `<p>Hi ${user.fullname || ''},</p>` +
                `<p>Thank you for applying for <em>"${job?.title || ''}"</em> at <strong>${companyName}</strong>. We regret to inform you that your application was <strong>not selected</strong> for further consideration.</p>` +
                `<p>Don't be discouraged — keep an eye on our job listings for other opportunities that match your profile.</p>` +
                `<p>Best regards,<br/>Job Portal Team</p>`;

        } else {
            // for other statuses we currently don't send mail
            return;
        }

        await sendMail(user.email, subject, text, html);

    } catch (err) {
        console.error('Failed to send application status email:', err);
        throw err;
    }
};