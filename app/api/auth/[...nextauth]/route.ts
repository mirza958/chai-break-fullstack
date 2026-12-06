// Auth.js handles /api/auth/* (session, csrf, callback...) for us
import { handlers } from "@/auth";

export const { GET, POST } = handlers;
