import { ArrowBigRight, ArrowRight, PlayIcon } from 'lucide-react'
import React from 'react'
import ai from '../assets/ai.png'
import { Button } from '../components/Button'
import vc from '../assets/vc.png';

function Home() {
    return (
        <div className='mt-10 home'>
            <h1 className='text-6xl tracking-widest'>
                Ace Your
                <ArrowRight className='text-white inline mx-4 bg-gradient-to-tr from-green-400 to-emerald-600 rounded-4xl  mx-2.5' width={110} height={65} />
                Next Interview with <br /> <span className='text-emerald-500'>AI</span>-Powered <span className=''><img className='w-30 inline object-cover h-15 rounded-r-full rounded-l-full' src={ai} alt="" /></span> practice
            </h1>

            <p className='text-xl tracking-widest mt-5 text-gray-500'>
                Practice realistic interviews with AI to get instant feedback <br /> and improve your communication skills.
            </p>

            <div className="flex mt-7 justify-between relative overflow-hidden">
                {/* review */}
                <div className="w-[300px] rounded-2xl bg-white p-4 shadow-lg max-h-fit self-start home-animate">

                    {/* Top Row */}
                    <div className="flex items-center gap-3 mb-4 justify-between">
                        {/* Avatars */}
                        <div className="flex -space-x-2">
                            <img
                                src="https://randomuser.me/api/portraits/women/44.jpg"
                                className="w-8 h-8 rounded-full border-2 border-white"
                            />
                            <img
                                src="https://randomuser.me/api/portraits/men/32.jpg"
                                className="w-8 h-8 rounded-full border-2 border-white"
                            />
                            <img
                                src="https://randomuser.me/api/portraits/women/65.jpg"
                                className="w-8 h-8 rounded-full border-2 border-white"
                            />
                        </div>

                        {/* Stars + reviews */}
                        <div>
                            <div className="flex text-yellow-400 text-sm">
                                ★★★★★
                            </div>
                            <p className="text-sm font-medium">
                                18,921 <span className="text-gray-500">(reviews)</span>
                            </p>
                        </div>
                    </div>

                    {/* Quote */}
                    <p className="text-gray-700 text-md leading-relaxed mb-6">
                        “A smart platform for candidates to improve and master their interview skills”
                    </p>

                    {/* Button */}
                    <Button >Start Mock Interview</Button>

                </div>

                {/* image */}
                <div>
                    <img src={vc} alt="" />
                </div>

                {/* Demo */}
                <div className="max-w-[300px]  flex flex-col items-start self-end home-animate-reverse">

                    {/* Heading */}
                    <h2 className="text-xl font-semibold text-gray-900 leading-snug">
                    Let’s turn your
                        
                    </h2>
                    <h2 className="text-xl font-semibold text-gray-900 leading-snug">
                        preparation into success
                    </h2>

                    {/* Subtext */}
                    <p className="text-gray-500 text-md mt-4">
                        Our top specialists will help you
                    </p>
                    <p className="text-gray-500 text-md mb-4">
                         create the project of your dreams
                    </p>

                    {/* Button */}
                    <button className="mt-4 inline-flex items-center gap-2 rounded-xl border-2 border-green-400 px-6 py-3 text-green-500 font-semibold hover:bg-green-50 transition">
                        <PlayIcon />
                        Watch Demo
                    </button>

                </div>
            </div>
        </div>
    )
}

export default Home