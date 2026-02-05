import { currentUser } from "@clerk/nextjs/server";
import axios from "axios";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    const user = await currentUser();


    const newUser = await axios.post('http://localhost:8080/api/user/register', {
  name: user?.firstName,
  email: user?.emailAddresses[0].emailAddress,
});

console.log(newUser);

   

    return NextResponse.json(newUser.data);
    // return
}