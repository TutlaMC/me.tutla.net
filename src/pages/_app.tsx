import "@/styles/globals.css";
import type { AppProps } from "next/app";
import { Inter, Fira_Code } from "next/font/google";

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const fira = Fira_Code({ subsets: ['latin'], variable: '--font-fira' });

export default function App({ Component, pageProps }: AppProps) {
  return (
    <main className={`${inter.variable} ${fira.variable} font-ui`}>
      <Component {...pageProps} />
    </main>
  );
}
