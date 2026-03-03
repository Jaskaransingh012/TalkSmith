import { currentUser } from "@clerk/nextjs/server";
import { useAuth } from "@clerk/nextjs";
import axios from "axios";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {

  const {getToken} = useAuth();
    const user = await currentUser();
    const token = await getToken();
    


    const newUser = await axios.post('http://localhost:8080/api/user/register', {
  name: user?.firstName,
  email: user?.emailAddresses[0].emailAddress,
});

console.log(newUser);

   

    return NextResponse.json(newUser.data);
    // return
}