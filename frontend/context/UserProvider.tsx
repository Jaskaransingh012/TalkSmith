"use client";
import React, { useEffect } from 'react'
import { UserDetailContext } from './userDetailContext'
import { useUser } from '@clerk/nextjs'
import axios from "axios"

function UserProvider({children} : {children : React.ReactNode}) {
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

export default UserProvider