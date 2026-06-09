import Navbar from "@/components/Navbar";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <main>{children}</main>
      <footer className="mt-16 border-t border-stone-200 bg-white py-8 text-center text-sm text-stone-400">
        SoloBites — cook solo, eat well.
      </footer>
    </>
  );
}
