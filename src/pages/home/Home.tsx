import Community from "../../components/community/Community";
import StorePreview from "../../components/features/Features";
import Footer from "../../components/footer/Footer";
import Hero from "../../components/hero/Hero";
import Nav from "../../components/nav/Nav";
import ServerInfo from "../../components/serverInfo/ServerInfo";

export default function Home() {

    return (
        <main>
            <Nav />
            <Hero />
            <ServerInfo />
            <StorePreview />
            <Community />
            <Footer />
        </main>
    )
}