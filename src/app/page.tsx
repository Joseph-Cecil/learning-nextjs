'use client'

import { useState } from "react"

export default function Home(){

  const [count, setCount] = useState(0);
  const [hoursStudied, setHoursStudied] = useState(0);
  const [conceptLearned, setConceptLearned]=useState(0);
  const [projectBuilt, setProjectBuilt] = useState(0);

  const handleClick=()=> {
    setCount(count + 1);
  }

  const handleHoursStudied = () => {
    setHoursStudied(hoursStudied + 1);
  }

  const handleConceptlearned = () => {
    setConceptLearned(conceptLearned + 1);
  }

  const handleProjectBuilt = () => {
    setProjectBuilt(projectBuilt + 1);
  }

  return (
    <div className="min-h-screen bg-blue-50">
      <h1 className="text-6xl font-bold text-center pt-10">
        Joseph's Learning Tracker
      </h1>
      <p className="text-center mt-4 text-gray-600">
        Track Your Coding Journey
      </p>
      <p className="text-center mt-3 text-gray-600 ">Started: 23rd October</p>
      
      <div className="text-center mt-8">
      <p className="text-2xl mb-4">You have clicked {count} {count > 1 ? 'times' : 'time'}</p>
      <p className="">You have Studied for {hoursStudied} {hoursStudied > 1 ? 'hours' : 'hour'}</p>
      <p>You have built {projectBuilt} {projectBuilt > 1 ? 'Projects' : 'Project'}</p>
      <p>You have Learnt {conceptLearned} {conceptLearned > 1 ? 'concepts' : 'concept'}</p>
      <button onClick={handleClick} className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600">
        Click Me!
      </button>
      <button onClick={handleHoursStudied}>Hours Studied</button>
      <button onClick={handleConceptlearned}>Concept Learned</button>
      <button onClick={handleProjectBuilt}>Project Built</button>
      </div>
    </div>
  )
}