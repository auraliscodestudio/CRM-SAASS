"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/Button";

export default function SuccessPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-black via-zinc-950 to-black">
      <Navbar />
      <section className="mx-auto flex max-w-xl flex-col items-center px-6 py-32 text-center">
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 16 }}
          className="rounded-full bg-green-500/15 p-6"
        >
          <CheckCircle2 className="h-12 w-12 text-green-400" />
        </motion.div>
        <h1 className="mt-8 text-3xl font-semibold tracking-tight md:text-4xl">
          Orden recibida
        </h1>
        <p className="mt-3 text-white/60">
          Te enviamos los detalles por email. Podes ver tus ordenes en el
          dashboard.
        </p>
        <div className="mt-8 flex gap-3">
          <Link href="/dashboard">
            <Button>Ir al dashboard</Button>
          </Link>
          <Link href="/store">
            <Button variant="outline">Seguir comprando</Button>
          </Link>
        </div>
      </section>
    </main>
  );
}
