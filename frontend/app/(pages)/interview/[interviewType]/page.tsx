import InterviewConfigForm from '@/components/InterViewForm'
import { Loader2Icon } from 'lucide-react'
import React, { Suspense } from 'react'

function page() {

    
  return (
    <Suspense fallback={<Loader2Icon className='animate-spin' />}> 


        <InterviewConfigForm />

    </Suspense>
    
  )
}

export default page