
import { Metadata } from "next";
import {Inter} from 'next/font/google'
import './globals.css'
import Navigation from "@/components/Navigation";
import SessionChildren from "@/components/sessionChildren";
import ProtectedRoute from "./protected/page";

const inter = Inter({subsets:['latin']});

export const metadata: Metadata={
  title:'Learning Tracker',
  description:'Track Your Coding Journey'
}

export default async function RootLayout({children}:{children:React.ReactNode}) {

  return(
    <html>
      <body className={inter.className}>
        <SessionChildren>
          <ProtectedRoute/>
         <Navigation/>
        <main className="min-h-screen bg-gray-50">
          {children}
        </main>
        </SessionChildren>
      </body>
    </html>
  )
}