import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {title:"Java Backend Academy",description:"Learn Java. Build real backends.",manifest:"/manifest.webmanifest",icons:{icon:"/academy-icon-192.png"}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
