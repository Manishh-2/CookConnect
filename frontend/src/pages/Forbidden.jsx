import { Link } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";

export default function Forbidden() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f3f4f6] text-[#1a1c1f]">
      <Navbar />
      <main className="flex flex-1 items-center">
        <Container className="py-24 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-brand-100 text-brand-700">
            <span className="material-icons text-[28px]" aria-hidden="true">
              gpp_maybe
            </span>
          </div>
          <p className="mt-4 font-display text-6xl font-extrabold text-brand-600">
            403
          </p>
          <h1 className="mt-3 font-display text-2xl font-bold text-[#1a1c1f]">
            Access denied
          </h1>
          <p className="mx-auto mt-2 max-w-md text-[#464555]">
            Your account does not have permission to open this page. Only
            CookConnect admins can enter the Admin Portal.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button as={Link} to="/dashboard">
              Back to dashboard
            </Button>
            <Button as={Link} to="/" variant="outline">
              Back to home
            </Button>
          </div>
        </Container>
      </main>
      <Footer />
    </div>
  );
}
