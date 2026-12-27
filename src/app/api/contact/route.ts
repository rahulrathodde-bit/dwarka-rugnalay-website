import { validateContact } from "@/lib/forms";
import { handleEnquiry } from "@/server/enquiries";

export const POST = (request: Request) => handleEnquiry(request, validateContact);
