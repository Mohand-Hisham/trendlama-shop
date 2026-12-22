import { auth } from "@/server/auth";

/** Sign up, log in, log out and Google, all answered by Better Auth. */
const answer = async (request: Request) => {
  try {
    return await (await auth()).handler(request);
  } catch (error) {
    console.error("auth failed", error);
    return Response.json(
      { message: "Something went wrong on our side. Try again in a moment." },
      { status: 503 },
    );
  }
};

export { answer as GET, answer as POST };
