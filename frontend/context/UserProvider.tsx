"use client";
import React, { useEffect } from 'react'
import { UserDetailContext } from './userDetailContext'
import { useUser } from '@clerk/nextjs'
import axios from "axios"

function ClerkUserProvider({children} : {children : React.ReactNode}) {
    const [userDetail, setUserDetail] = React.useState<any>(undefined);
    const {user} = useUser();
    const createNewUser = async () => {
        const res = await axios.post('/api/user');
        console.log(res);
        setUserDetail(res?.data);

    }
    useEffect(()=>{
        user && createNewUser();
    },[user])


  return (
    <UserDetailContext.Provider value={{userDetail, setUserDetail}}>
        {children}
    </UserDetailContext.Provider>
  )
}

function LocalUserProvider({children} : {children : React.ReactNode}) {
    const [userDetail, setUserDetail] = React.useState<any>(undefined);
    return (
      <UserDetailContext.Provider value={{userDetail, setUserDetail}}>
          {children}
      </UserDetailContext.Provider>
    )
}

function UserProvider({children} : {children : React.ReactNode}) {
    const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

    if (!clerkEnabled) {
      return <LocalUserProvider>{children}</LocalUserProvider>
    }

    return <ClerkUserProvider>{children}</ClerkUserProvider>;
}

export default UserProvider