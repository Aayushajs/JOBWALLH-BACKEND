import express from "express";
import { login, logout, register, updateProfile, getAllStudents, getAllRecruiters, checkPremiumStatus } from "../controllers/user.controller.js";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import { singleUpload } from "../middlewares/mutler.js";
 
const router = express.Router();

router.route("/register").post(singleUpload,register);
router.route("/login").post(login);
router.route("/logout").get(logout);
router.route("/profile/update").post(isAuthenticated,singleUpload,updateProfile);
router.route("/get/students").get(getAllStudents);
router.route("/get/recuiters").get(getAllRecruiters);
router.route("/premium-status").get(isAuthenticated, checkPremiumStatus);

export default router;

