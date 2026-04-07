import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware";
import { getAllCourses } from "../controller/course/course.controller";


const router = Router();

router.get("/",(req, res)=>{
    const courses = getAllCourses();
    return res.json(courses);
})


export default router;